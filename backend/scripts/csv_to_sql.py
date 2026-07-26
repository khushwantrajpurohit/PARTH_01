"""
Generates: insert_pyq_questions.sql — run in Supabase SQL editor.

Usage:
    python backend/scripts/csv_to_sql.py
"""
import csv
import os

CSV_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "questions-classified.csv")
OUT_PATH = os.path.join(os.path.dirname(__file__), "insert_pyq_questions.sql")

def esc(val):
    """Escape a string value for SQL."""
    if val is None or val.strip() == "":
        return "NULL"
    # Supabase's SQL editor can behave badly with very large pasted INSERTs
    # containing semicolons inside string literals, so normalize them away.
    cleaned = val.replace(";", ",").replace("\r", " ").replace("\n", " ").strip()
    return "'" + cleaned.replace("'", "''") + "'"

rows = []
with open(CSV_PATH, newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for r in reader:
        rows.append(r)

BATCH = 100
with open(OUT_PATH, "w") as out:
    out.write("-- Auto-generated from questions-classified.csv\n")
    out.write("-- Run in Supabase SQL editor.\n\n")

    for start in range(0, len(rows), BATCH):
        chunk = rows[start:start + BATCH]
        out.write("insert into pyq_questions (subject, topic, difficulty, question_text, source) values\n")

        for i, r in enumerate(chunk):
            subject = esc(r.get("subject", ""))
            topic = esc(r.get("topic", ""))
            difficulty = esc(r.get("difficulty", "medium"))
            question_text = esc(r.get("question_text", ""))
            source = esc("dataset")

            comma = "," if i < len(chunk) - 1 else ";"
            out.write(f"  ({subject}, {topic}, {difficulty}, {question_text}, {source}){comma}\n")
        out.write("\n")

    out.write("\n-- All {} questions inserted.\n".format(len(rows)))

print(f"✓ Wrote {len(rows)} INSERTs to {OUT_PATH}")
