import os
import re
import uuid
import psycopg2
from dotenv import load_dotenv
from datasets import load_dataset

load_dotenv(dotenv_path="../.env.local")

# Kenya Law court code -> human-readable court name
COURT_CODES = {
    "KESC": "Supreme Court",
    "KECA": "Court of Appeal",
    "KEHC": "High Court",
    "KEMC": "Magistrates Court",
    "KEELC": "Environment and Land Court",
    "KEELRC": "Employment and Labour Relations Court",
    "KETAT": "Tax Appeals Tribunal",
    "KEMAC": "Military Court",
    "KEPPDT": "Political Parties Disputes Tribunal",
}

# Neutral citation, e.g. "[2025] KEMC 94 (KLR)" inside the title
NEUTRAL_CITATION_RE = re.compile(
    r"\[(\d{4})\]\s*([A-Z]{2,})\s*(\d+)\s*\(?KLR\)?", re.IGNORECASE
)

YEAR_RE = re.compile(r"(\d{4})")


def get_db_connection():
    return psycopg2.connect(os.getenv("DATABASE_URL"))


def parse_citation_court_year(title: str):
    """Extract neutral citation, court name and year from a case title."""
    m = NEUTRAL_CITATION_RE.search(title)
    if not m:
        return None, None, None
    year = int(m.group(1))
    code = m.group(2).upper()
    num = m.group(3)
    citation = f"[{year}] {code} {num} (KLR)"
    court = COURT_CODES.get(code, code)
    return citation, court, year


def ingest_metadata():
    max_docs = os.getenv("MAX_DOCS")
    max_docs = int(max_docs) if max_docs else None

    conn = get_db_connection()
    cur = conn.cursor()

    print("Loading dataset from Hugging Face (MakiniAI/kenya-law-corpus)...")
    dataset = load_dataset("MakiniAI/kenya-law-corpus", split="train", streaming=True)

    seen = set()
    inserted = 0
    updated = 0

    for row in dataset:
        metadata = row.get("metadata") or {}
        title = metadata.get("title") or "Untitled"
        source_url = metadata.get("url")
        doc_type_raw = metadata.get("type", "case_law")
        date = metadata.get("date") or ""

        # The corpus is chunked: the same document appears across multiple
        # chunk rows, so deduplicate on the title.
        if title in seen:
            continue
        seen.add(title)

        doc_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, title))

        if doc_type_raw == "case_law":
            citation, court, year = parse_citation_court_year(title)
            doc_type = "CASE"
        else:
            # Legislation / statutes have no neutral citation or court.
            citation, court = None, None
            m_year = YEAR_RE.search(date)
            year = int(m_year.group(1)) if m_year else None
            doc_type = "STATUTE"

        cur.execute(
            """
            INSERT INTO "LegalDocument"
                (id, title, citation, court, year, "docType", "sourceUrl", "createdAt", "updatedAt")
            VALUES (%s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
            ON CONFLICT (id) DO UPDATE SET
                citation   = EXCLUDED.citation,
                court      = EXCLUDED.court,
                year       = EXCLUDED.year,
                "docType"  = EXCLUDED."docType",
                "sourceUrl" = EXCLUDED."sourceUrl",
                "updatedAt" = NOW()
            RETURNING (xmax = 0) AS was_inserted
            """,
            (doc_id, title, citation, court, year, doc_type, source_url),
        )
        was_inserted = cur.fetchone()[0]
        if was_inserted:
            inserted += 1
        else:
            updated += 1

        total = inserted + updated
        if total % 500 == 0:
            conn.commit()
            print(f"Processed {total} documents ({inserted} new, {updated} updated)...")

        if max_docs and total >= max_docs:
            break

    conn.commit()
    cur.close()
    conn.close()
    print(f"Ingestion complete: {inserted} inserted, {updated} updated.")


if __name__ == "__main__":
    ingest_metadata()
