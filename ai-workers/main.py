from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from groq import Groq
import psycopg2
import os
import boto3
from dotenv import load_dotenv
from sentence_transformers import SentenceTransformer

load_dotenv(dotenv_path="../.env.local")

app = FastAPI(title="SheriaHub AI Worker")
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

print("Loading embedding model...")
model = SentenceTransformer('all-MiniLM-L6-v2')

# Initialize Cloudflare R2 Client
s3 = boto3.client(
    's3',
    endpoint_url=os.getenv("R2_ENDPOINT"),
    aws_access_key_id=os.getenv("R2_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("R2_SECRET_ACCESS_KEY"),
    region_name="auto"
)
BUCKET = os.getenv("R2_BUCKET_NAME")

def get_db_connection():
    return psycopg2.connect(os.getenv("DATABASE_URL"))

class ChatRequest(BaseModel):
    query: str

@app.post("/api/chat")
def chat_with_ai(request: ChatRequest):
    try:
        # 1. Embed the query
        query_embedding = model.encode(request.query).tolist()

        # 2. Find the closest chunks in Neon
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("""
            SELECT c."r2Key", d.title, d.citation
            FROM "DocumentChunk" c
            JOIN "LegalDocument" d ON c."documentId" = d.id
            ORDER BY c.embedding <=> %s::vector
            LIMIT 3;
        """, (query_embedding,))
        
        rows = cur.fetchall()
        cur.close()
        conn.close()

        if not rows:
            return {"answer": "I could not find any relevant legal documents.", "sources": []}

        context = ""
        sources = []
        
        # 3. Fetch the actual text from Cloudflare R2
        for r2_key, title, citation in rows:
            response = s3.get_object(Bucket=BUCKET, Key=r2_key)
            chunk_text = response['Body'].read().decode('utf-8')
            
            context += f"Document: {title} ({citation})\nContent: {chunk_text}\n\n"
            if title not in [s["title"] for s in sources]:
                sources.append({"title": title, "citation": citation})

        # 4. Ask Groq
        prompt = f"""You are SheriaHub, a Kenyan legal AI assistant. 
Answer the user's question based ONLY on the provided legal context. 
If the answer is not in the context, say "I don't have that information."
Always cite the document title.

Context:
{context}

Question: {request.query}
"""

        completion = groq_client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2,
            max_tokens=1024,
        )

        return {"answer": completion.choices[0].message.content, "sources": sources}

    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))