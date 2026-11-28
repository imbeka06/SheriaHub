import os
import requests
from bs4 import BeautifulSoup
import pymupdf
import boto3
import uuid
import psycopg2
from sentence_transformers import SentenceTransformer
from dotenv import load_dotenv
import time

load_dotenv(dotenv_path="../.env.local")

# Setup
print("Loading model...")
model = SentenceTransformer('all-MiniLM-L6-v2')
s3 = boto3.client('s3', endpoint_url=os.getenv("R2_ENDPOINT"), aws_access_key_id=os.getenv("R2_ACCESS_KEY_ID"), aws_secret_access_key=os.getenv("R2_SECRET_ACCESS_KEY"), region_name="auto")
BUCKET = os.getenv("R2_BUCKET_NAME")
conn = psycopg2.connect(os.getenv("DATABASE_URL"))
cur = conn.cursor()

headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}

# SAFLII Kenya Supreme Court page (Example index)
#  scraping the main index for recent cases
index_url = "http://www.saflii.org/cgi-bin/sinosrch.cgi?method=auto&meta=%2Fsaflii&mask_path=ke%2Fcases%2FKEHC"
print(f"Fetching SAFLII index: {index_url}")
resp = requests.get(index_url, headers=headers)
soup = BeautifulSoup(resp.content, 'html.parser')

# Find links to cases (SAFLII usually links to .html or .pdf pages)
links = soup.find_all('a', href=True)
case_links = [l for l in links if '/ke/cases/' in l['href']][:10] # First 10

for link in case_links:
    case_url = link['href']
    if not case_url.startswith('http'):
        case_url = "http://www.saflii.org" + case_url
    
    title = link.text.strip()
    if len(title) < 10: continue
    
    print(f"\n Found: {title}")
    
    try:
        # Fetch the case page
        page_resp = requests.get(case_url, headers=headers)
        page_soup = BeautifulSoup(page_resp.content, 'html.parser')
        
        # SAFLII usually has the full text in the HTML or a link to a PDF
        # Let's look for a PDF link first
        pdf_link = page_soup.find('a', href=lambda href: href and href.lower().endswith('.pdf'))
        
        full_text = ""
        if pdf_link:
            pdf_url = pdf_link['href']
            if not pdf_url.startswith('http'):
                pdf_url = "http://www.saflii.org" + pdf_url
            
            print(f"   Downloading PDF...")
            pdf_data = requests.get(pdf_url, headers=headers).content
            doc = pymupdf.open(stream=pdf_data, filetype="pdf")
            for page in doc:
                full_text += page.get_text()
        else:
            # Fallback: try to extract text from the HTML body
            print(f"   No PDF, extracting HTML text...")
            # SAFLII puts the judgment in the main content area
            content_div = page_soup.find('div', {'id': 'content'}) or page_soup.find('div', {'class': 'maincontent'}) or page_soup.body
            if content_div:
                full_text = content_div.get_text(separator="\n", strip=True)
        
        if len(full_text) > 500:
            doc_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, title))
            chunk_id = str(uuid.uuid4())
            r2_key = f"chunks/{doc_id}/{chunk_id}.txt"
            
            s3.put_object(Bucket=BUCKET, Key=r2_key, Body=full_text)
            
            cur.execute("""
                INSERT INTO "LegalDocument" (id, title, citation, court, "docType", "createdAt", "updatedAt")
                VALUES (%s, %s, %s, %s, %s, NOW(), NOW()) ON CONFLICT DO NOTHING
            """, (doc_id, title, "SAFLII", "High Court", "CASE"))
            
            embedding = model.encode(full_text[:5000]).tolist()
            cur.execute("""
                INSERT INTO "DocumentChunk" (id, "documentId", "r2Key", embedding)
                VALUES (%s, %s, %s, %s::vector)
            """, (chunk_id, doc_id, r2_key, embedding))
            
            conn.commit()
            print(f"   Saved clean text to R2 & Neon.")
        else:
            print(f"   Text too short.")
            
        time.sleep(2) # Be respectful
        
    except Exception as e:
        print(f"    Error: {e}")
        conn.rollback()

print("\nDone!")