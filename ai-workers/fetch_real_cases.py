import os
import requests
import fitz  # PyMuPDF
import boto3
import uuid
import psycopg2
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv
from bs4 import BeautifulSoup
import time

load_dotenv(dotenv_path="../.env.local")

# 1. Setup
print("Loading model...")
model = SentenceTransformer('all-MiniLM-L6-v2')
s3 = boto3.client('s3', endpoint_url=os.getenv("R2_ENDPOINT"), aws_access_key_id=os.getenv("R2_ACCESS_KEY_ID"), aws_secret_access_key=os.getenv("R2_SECRET_ACCESS_KEY"), region_name="auto")
BUCKET = os.getenv("R2_BUCKET_NAME")
conn = psycopg2.connect(os.getenv("DATABASE_URL"))
cur = conn.cursor()

# 2. Fetch a list of real case URLs (Using Kenya Law search)
headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
search_url = "http://kenyalaw.org/caselaw/cases/advance_search/?court=1" # Supreme Court

print("Searching Kenya Law...")
response = requests.get(search_url, headers=headers)
soup = BeautifulSoup(response.content, 'html.parser')
links = soup.select('a[href*="/caselaw/cases/view/"]')[:10] # Fetch first 10 for testing

if not links:
    print("No cases found. The site structure might have changed or blocked the request.")
    exit()

for link in links:
    case_url = "http://kenyalaw.org" + link['href']
    title = link.text.strip()
    print(f"\n Processing: {title}")
    
    try:
        # 3. Find the PDF link on the case page
        case_resp = requests.get(case_url, headers=headers)
        case_soup = BeautifulSoup(case_resp.content, 'html.parser')
        pdf_link = case_soup.find('a', href=lambda href: href and href.lower().endswith('.pdf'))
        
        if pdf_link:
            pdf_url = "http://kenyalaw.org" + pdf_link['href']
            print(f"   Downloading PDF...")
            
            # 4. Download PDF and extract text
            pdf_data = requests.get(pdf_url, headers=headers).content
            doc = fitz.open(stream=pdf_data, filetype="pdf")
            
            full_text = ""
            for page in doc:
                full_text += page.get_text()
                
            # 5. Upload text to R2 & Embed in Neon
            if len(full_text) > 500: # Ensure we actually got text
                doc_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, title))
                chunk_id = str(uuid.uuid4())
                r2_key = f"chunks/{doc_id}/{chunk_id}.txt"
                
                # Save full PDF text to R2
                s3.put_object(Bucket=BUCKET, Key=r2_key, Body=full_text)
                
                # Save metadata to Neon
                cur.execute("""
                    INSERT INTO "LegalDocument" (id, title, citation, court, "docType", "createdAt", "updatedAt")
                    VALUES (%s, %s, %s, %s, %s, NOW(), NOW()) ON CONFLICT DO NOTHING
                """, (doc_id, title, "Official PDF", "Supreme Court", "CASE"))
                
                # Embed the first 5000 chars for the AI Search
                embedding = model.encode(full_text[:5000]).tolist()
                cur.execute("""
                    INSERT INTO "DocumentChunk" (id, "documentId", "r2Key", embedding)
                    VALUES (%s, %s, %s, %s::vector)
                """, (chunk_id, doc_id, r2_key, embedding))
                
                conn.commit()
                print(f"    Successfully saved clean text to R2 & Neon.")
            else:
                print(f"    PDF text was too short. Skipping.")
        else:
            print(f"    No PDF link found on this page.")
            
        time.sleep(2) # Be respectful to Kenya Law servers
        
    except Exception as e:
        print(f"   Error: {e}")
        conn.rollback()

print("\nTest complete! 10 real cases processed.")