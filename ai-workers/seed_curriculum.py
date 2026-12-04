import os
import uuid
import psycopg2
from dotenv import load_dotenv

load_dotenv(dotenv_path="../.env.local")

YEARS = [("Year 1", 1), ("Year 2", 2), ("Year 3", 3), ("Year 4", 4)]

UNITS = {
    "Year 1": [
        ("Legal Systems and Methods", "GPR 101"),
        ("Constitutional Law I", "GPR 103"),
        ("Law of Contract I", "GPR 105"),
        ("Criminal Law I", "GPR 107"),
        ("Law of Torts I", "GPR 109"),
        ("Social Foundations of Law", "GPR 111"),
    ],
    "Year 2": [
        ("Constitutional Law II", "GPR 102"),
        ("Law of Contract II", "GPR 104"),
        ("Criminal Procedure", "GPR 106"),
        ("Law of Torts II", "GPR 108"),
        ("Administrative Law", "GPR 110"),
        ("Equity and the Law of Trusts", "GPR 112"),
    ],
    "Year 3": [
        ("Land Law", "GPR 201"),
        ("Family Law", "GPR 203"),
        ("Law of Evidence", "GPR 205"),
        ("Commercial Law", "GPR 207"),
        ("Civil Procedure", "GPR 209"),
        ("Company Law", "GPR 211"),
    ],
    "Year 4": [
        ("Jurisprudence", "GPR 202"),
        ("Conveyancing", "GPR 204"),
        ("Public International Law", "GPR 206"),
        ("Labour Law", "GPR 208"),
        ("Banking and Insurance Law", "GPR 210"),
        ("Professional Ethics and Practice", "GPR 212"),
    ],
}


def seed():
    conn = psycopg2.connect(os.getenv("DATABASE_URL"))
    cur = conn.cursor()
    years_added = 0
    units_added = 0

    for year_name, order in YEARS:
        cur.execute('SELECT id FROM "AcademicYear" WHERE name = %s', (year_name,))
        row = cur.fetchone()
        if row:
            year_id = row[0]
        else:
            year_id = str(uuid.uuid4())
            cur.execute(
                'INSERT INTO "AcademicYear" (id, name, "order", "createdAt") VALUES (%s, %s, %s, NOW())',
                (year_id, year_name, order),
            )
            years_added += 1

        for unit_name, code in UNITS[year_name]:
            cur.execute('SELECT id FROM "StudyUnit" WHERE name = %s AND "yearId" = %s', (unit_name, year_id))
            if not cur.fetchone():
                cur.execute(
                    'INSERT INTO "StudyUnit" (id, name, code, "yearId", "createdAt") VALUES (%s, %s, %s, %s, NOW())',
                    (str(uuid.uuid4()), unit_name, code, year_id),
                )
                units_added += 1

    conn.commit()
    cur.close()
    conn.close()
    print(f"Seed complete: {years_added} years added, {units_added} units added.")


if __name__ == "__main__":
    seed()
