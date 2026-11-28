import os
import requests
import pymupdf  # The new recommended import
import boto3
import uuid
import psycopg2
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv
from pykenyalaw import Client, SearchRequest

load_dotenv(dotenv_path="../.env.local")

# 1. Setup
print("Loading model...")
model = SentenceTransformer('all-MiniLM-L6-v2')
s3 = boto3.client('s3', endpoint_url=os.getenv("R2_ENDPOINT"), aws_access_key_id=os.getenv("R2_ACCESS_KEY_ID"), aws_secret_access_key=os.getenv("R2_SECRET_ACCESS_KEY"), region_name="auto")
BUCKET = os.getenv("R2_BUCKET_NAME")
conn = psycopg2.connect(os.getenv("DATABASE_URL"))
cur = conn.cursor()

# 2. Use the Official Client to find cases
print("Searching Kenya Law via official client...")
client = Client()
try:
    # Search for a general term like "land" to get recent cases
    results = client.search(SearchRequest(query="land", court="Supreme Court"))
    
    count = 0
    for doc in results:
        if count >= 10: # Test with first 10
            break
            
        print(f"\nFound: {doc.title}")
        print(f"   URL: {doc.url}")
        
        # The official client gives us the URL to the judgment page
        # We need to find the PDF link on that page
        headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
        page_resp = requests.get(doc.url, headers=headers)
        
        # Look for the PDF link in the page
        from bs4 import BeautifulSoup
        soup = BeautifulSoup(page_resp.content, 'html.parser')
        pdf_link = soup.find('a', href=lambda href: href and href.lower().endswith('.pdf'))
        
        if pdf_link:
            pdf_url = pdf_link['href']
            if not pdf_url.startswith('http'):
                pdf_url = "http://kenyalaw.org" + pdf_url
            
            print(f"   Downloading PDF: {pdf_url}")
            pdf_data = requests.get(pdf_url, headers=headers).content
            
            # Parse PDF
            doc_pdf = pymupdf.open(stream=pdf_data, filetype="pdf")
            full_text = ""
            for page in doc_pdf:
                full_text += page.get_text()
            
            if len(full_text) > 500:
                doc_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, doc.title))
                chunk_id = str(uuid.uuid4())
                r2_key = f"chunks/{doc_id}/{chunk_id}.txt"
                
                s3.put_object(Bucket=BUCKET, Key=r2_key, Body=full_text)
                
                cur.execute("""
                    INSERT INTO "LegalDocument" (id, title, citation, court, "docType", "createdAt", "updatedAt")
                    VALUES (%s, %s, %s, %s, %s, NOW(), NOW()) ON CONFLICT DO NOTHING
                """, (doc_id, doc.title, doc.citation or "Official", doc.court or "Supreme Court", "CASE"))
                
                embedding = model.encode(full_text[:5000]).tolist()
                cur.execute("""
                    INSERT INTO "DocumentChunk" (id, "documentId", "r2Key", embedding)
                    VALUES (%s, %s, %s, %s::vector)
                """, (chunk_id, doc_id, r2_key, embedding))
                
                conn.commit()
                print(f"    Saved real text to R2 & Neon.")
                count += 1
            else:
                print(f"    PDF text was too short.")
        else:
            print(f"    No PDF link found on this page.")
            
except Exception as e:
    print(f"Error: {e}")

print("\nTest complete!")