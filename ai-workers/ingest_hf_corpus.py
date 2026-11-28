import os
import psycopg2
import uuid
import boto3
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv
from datasets import load_dataset
import time

load_dotenv(dotenv_path="../.env.local")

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

def ingest_corpus():
    conn = get_db_connection()
    cur = conn.cursor()

    print("Loading dataset from Hugging Face...")
    dataset = load_dataset("MakiniAI/kenya-law-corpus", split="train", streaming=True)
    
    count = 0
    processed_titles = set()
    
    for row in dataset:
        text = row['text']
        metadata = row['metadata'] 
        title = metadata.get('title', 'Unknown Kenyan Legal Document')

        # 1. Create deterministic ID based on the title
        doc_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, title))
        
        # 2. Check if we've already created the Document Metadata
        if title not in processed_titles:
            cur.execute('SELECT id FROM "LegalDocument" WHERE id = %s', (doc_id,))
            exists = cur.fetchone()
            
            if not exists:
                cur.execute("""
                    INSERT INTO "LegalDocument" (id, title, citation, court, "docType", "createdAt", "updatedAt")
                    VALUES (%s, %s, %s, %s, %s, NOW(), NOW())
                """, (doc_id, title, "HF Corpus", "Various", "CASE"))
                conn.commit()
            
            processed_titles.add(title)

        chunk_id = str(uuid.uuid4())
        r2_key = f"chunks/{doc_id}/{chunk_id}.txt"
        
        try:
            # 3. Upload text to Cloudflare R2
            s3.put_object(Bucket=BUCKET, Key=r2_key, Body=text)

            # 4. Generate embedding and insert into DocumentChunk
            embedding = model.encode(text).tolist()
            cur.execute("""
                INSERT INTO "DocumentChunk" (id, "documentId", "r2Key", embedding)
                VALUES (%s, %s, %s, %s::vector)
            """, (chunk_id, doc_id, r2_key, embedding))
            
            conn.commit()
            count += 1
            
            if count % 100 == 0:
                print(f"Successfully processed {count} chunks...")
                time.sleep(1) 
                
        except Exception as e:
            print(f"Error: {e}")
            conn.rollback()

    cur.close()
    conn.close()
    print(f"Ingestion complete! Added {count} chunks.")

if __name__ == "__main__":
    ingest_corpus()