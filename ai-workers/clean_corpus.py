import os
import boto3
import re
import psycopg2
from dotenv import load_dotenv
import time

load_dotenv(dotenv_path="../.env.local")

s3 = boto3.client(
    's3',
    endpoint_url=os.getenv("R2_ENDPOINT"),
    aws_access_key_id=os.getenv("R2_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("R2_SECRET_ACCESS_KEY"),
    region_name="auto"
)
BUCKET = os.getenv("R2_BUCKET_NAME")
conn = psycopg2.connect(os.getenv("DATABASE_URL"))
cur = conn.cursor()

# Regex patterns to remove common junk
JUNK_PATTERNS = [
    r"Download\s+(DOCX|PDF)\s*\(\d+\.?\d*\s*KB\)",
    r"Report\s+a\s+problem",
    r"Toggle\s+dropdown",
    r"Skip\s+to\s+document\s+content",
    r"Loading\s+PDF\.\.\.",
    r"To\s+the\s+top",
    r"Cited\s+documents?",
    r"Documents\s+citing\s+this\s+one",
    r"Copy\s+Media\s+Neutral\s+Citation",
    r"Copy\s+Citation",
    r"Case\s+action\s+Judgment",
    r"Language\s+English",
    r"Type\s+Judgment",
]

def clean_text(text):
    for pattern in JUNK_PATTERNS:
        text = re.sub(pattern, "", text, flags=re.IGNORECASE)
    # Remove excessive whitespace and newlines
    text = re.sub(r'\n\s*\n', '\n\n', text)
    text = re.sub(r'[ \t]+', ' ', text)
    return text.strip()

print("Fetching all chunks from database...")
cur.execute('SELECT id, "r2Key" FROM "DocumentChunk"')
chunks = cur.fetchall()
print(f"Found {len(chunks)} chunks to clean.")

count = 0
for chunk_id, r2_key in chunks:
    try:
        # Download from R2
        response = s3.get_object(Bucket=BUCKET, Key=r2_key)
        original_text = response['Body'].read().decode('utf-8')
        
        # Clean it
        cleaned = clean_text(original_text)
        
        # Only re-upload if it actually changed and isn't empty
        if cleaned and cleaned != original_text:
            s3.put_object(Bucket=BUCKET, Key=r2_key, Body=cleaned)
            count += 1
            
            if count % 1000 == 0:
                print(f"Cleaned {count} chunks...")
                time.sleep(0.5) # Be gentle
                
    except Exception as e:
        print(f"Error cleaning {r2_key}: {e}")

print(f"Cleanup complete! Cleaned {count} chunks.")

cur.close()
conn.close()