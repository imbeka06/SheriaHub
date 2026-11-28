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

    print("Checking existing documents...")
    cur.execute('SELECT title FROM "LegalDocument"')
    existing_titles = set(row[0] for row in cur.fetchall())
    print(f"Found {len(existing_titles)} documents already in the database.")

    print("Loading dataset from Hugging Face...")
    dataset = load_dataset("MakiniAI/kenya-law-corpus", split="train", streaming=True)
    
    count = 0
    
    for row in dataset:
        text = row['text']
        metadata = row['metadata'] 
        title = metadata.get('title', 'Unknown Kenyan Legal Document')

        if title in existing_titles:
            continue

        doc_id = str(uuid.uuid4())
        chunk_id = str(uuid.uuid4())
        r2_key = f"chunks/{chunk_id}.txt"
        
        try:
            # 1. Upload text to Cloudflare R2
            s3.put_object(Bucket=BUCKET, Key=r2_key, Body=text)

            # 2. Insert ONLY metadata into LegalDocument
            cur.execute("""
                INSERT INTO "LegalDocument" (id, title, citation, court, "docType", "createdAt", "updatedAt")
                VALUES (%s, %s, %s, %s, %s, NOW(), NOW())
            """, (doc_id, title, "HF Corpus", "Various", "CASE"))
            
            # 3. Generate embedding and insert into DocumentChunk (No content!)
            embedding = model.encode(text).tolist()
            cur.execute("""
                INSERT INTO "DocumentChunk" (id, "documentId", "r2Key", embedding)
                VALUES (%s, %s, %s, %s::vector)
            """, (chunk_id, doc_id, r2_key, embedding))
            
            conn.commit()
            count += 1
            existing_titles.add(title)
            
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