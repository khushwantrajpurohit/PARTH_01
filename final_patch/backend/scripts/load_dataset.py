"""
One-time loader: reads questions-classified.csv + the supplementary
Algorithms/Databases/Compiler Design questions, and populates:
  1. syllabus_topics  (subject, topic, weightage)
  2. pyq_questions    (the actual question bank, real content everywhere)
  3. Pinecone         (an embedding per question, for RAG retrieval)

Run once after your Supabase schema (supabase_schema.sql) is applied and your
.env has real SUPABASE_URL/SUPABASE_SERVICE_KEY and PINECONE_API_KEY set:

    cd backend
    python scripts/load_dataset.py --csv ../questions-classified.csv

If Supabase isn't configured, this falls back to populating the in-memory
`memory_db` for local testing (won't persist across restarts, but lets you
verify the pipeline works before wiring real credentials).

Safe to re-run: uses upsert semantics keyed on (subject, topic) for syllabus
and skips re-embedding questions that already have a vector in Pinecone
(tracked via a local .pinecone_embedded_ids cache file).
"""

import argparse
import csv
import json
import os
import sys
import uuid
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.data.gate_cse_syllabus import SUBJECT_WEIGHTAGE, GAP_SUBJECT_TOPICS
from app.data.supplementary_questions import SUPPLEMENTARY_QUESTIONS
from app.database import is_supabase_configured, get_supabase, memory_db


def load_csv_questions(csv_path: str) -> list[dict]:
    questions = []
    with open(csv_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            questions.append({
                "subject": row["subject"].strip(),
                "topic": row["topic"].strip(),
                "difficulty": (row.get("difficulty") or "medium").strip().lower(),
                "question_text": row["question_text"].strip(),
                "source": "dataset",
            })
    return questions


def build_syllabus_topics(all_questions: list[dict]) -> list[dict]:
    """Derive (subject, topic) pairs from the actual question set, splitting
    each subject's total weightage evenly across its topics."""
    topics_by_subject: dict[str, set] = defaultdict(set)
    for q in all_questions:
        topics_by_subject[q["subject"]].add(q["topic"])

    # Make sure gap-subject topics are represented even if a subject somehow
    # has zero supplementary questions yet.
    for subject, topics in GAP_SUBJECT_TOPICS.items():
        for t in topics:
            topics_by_subject[subject].add(t)

    syllabus_topics = []
    for subject, topics in topics_by_subject.items():
        subject_weight = SUBJECT_WEIGHTAGE.get(subject, 5.0)
        per_topic_weight = subject_weight / max(len(topics), 1)
        for topic in topics:
            syllabus_topics.append({
                "subject": subject,
                "topic": topic,
                "weightage": round(per_topic_weight, 3),
            })
    return syllabus_topics


def upsert_supabase(all_questions: list[dict], syllabus_topics: list[dict]):
    supabase = get_supabase()

    print(f"Upserting {len(syllabus_topics)} syllabus_topics rows...")
    for row in syllabus_topics:
        supabase.table("syllabus_topics").upsert(row, on_conflict="subject,topic").execute()

    print(f"Inserting {len(all_questions)} pyq_questions rows (skipping exact-text duplicates)...")
    existing = supabase.table("pyq_questions").select("question_text").execute()
    existing_texts = {r["question_text"] for r in (existing.data or [])}

    batch = []
    inserted = 0
    for q in all_questions:
        if q["question_text"] in existing_texts:
            continue
        batch.append({**q, "id": str(uuid.uuid4())})
        if len(batch) >= 200:
            supabase.table("pyq_questions").insert(batch).execute()
            inserted += len(batch)
            batch = []
    if batch:
        supabase.table("pyq_questions").insert(batch).execute()
        inserted += len(batch)
    print(f"Inserted {inserted} new pyq_questions rows.")


def populate_memory_db(all_questions: list[dict], syllabus_topics: list[dict]):
    memory_db.syllabus_topics = [
        {**row, "id": str(uuid.uuid4())} for row in syllabus_topics
    ]
    memory_db.pyq_questions = [
        {**q, "id": str(uuid.uuid4())} for q in all_questions
    ]
    print(
        f"Populated memory_db with {len(memory_db.syllabus_topics)} syllabus_topics "
        f"and {len(memory_db.pyq_questions)} pyq_questions (in-memory only -- "
        f"this will NOT persist once this script exits; configure Supabase for "
        f"real persistence)."
    )


def embed_into_pinecone(all_questions: list[dict], cache_path: str):
    from app.config import settings
    if not settings.PINECONE_API_KEY:
        print("PINECONE_API_KEY not set -- skipping RAG embedding step.")
        return

    try:
        from langchain_openai import OpenAIEmbeddings
    except ImportError:
        print("langchain_openai not installed -- skipping RAG embedding step. "
              "Run: pip install langchain-openai")
        return

    from app.vector_store import pinecone_store
    if not pinecone_store.available:
        print("Pinecone store not available (check PINECONE_API_KEY) -- skipping.")
        return

    already_embedded: set = set()
    if os.path.exists(cache_path):
        with open(cache_path) as f:
            already_embedded = set(json.load(f))

    embedder = OpenAIEmbeddings(model="text-embedding-3-small")

    to_embed = [q for q in all_questions if q["question_text"] not in already_embedded]
    print(f"Embedding {len(to_embed)} questions into Pinecone "
          f"({len(already_embedded)} already embedded, skipping those)...")

    batch = []
    for q in to_embed:
        vector = embedder.embed_query(q["question_text"])
        batch.append({
            "id": str(uuid.uuid4()),
            "values": vector,
            "metadata": {
                "text": q["question_text"],
                "subject": q["subject"],
                "topic": q["topic"],
                "difficulty": q["difficulty"],
            },
        })
        already_embedded.add(q["question_text"])

        if len(batch) >= 100:
            pinecone_store.upsert(batch)
            batch = []

    if batch:
        pinecone_store.upsert(batch)

    with open(cache_path, "w") as f:
        json.dump(list(already_embedded), f)

    print("Done embedding into Pinecone.")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--csv", default="../questions-classified.csv",
                         help="Path to questions-classified.csv")
    parser.add_argument("--skip-embed", action="store_true",
                         help="Skip the Pinecone embedding step (useful for a quick DB-only run)")
    args = parser.parse_args()

    csv_questions = load_csv_questions(args.csv)
    all_questions = csv_questions + SUPPLEMENTARY_QUESTIONS
    print(f"Loaded {len(csv_questions)} dataset questions + "
          f"{len(SUPPLEMENTARY_QUESTIONS)} supplementary questions "
          f"= {len(all_questions)} total.")

    syllabus_topics = build_syllabus_topics(all_questions)

    if is_supabase_configured():
        upsert_supabase(all_questions, syllabus_topics)
    else:
        print("Supabase not configured -- falling back to in-memory population "
              "for a local test run.")
        populate_memory_db(all_questions, syllabus_topics)

    if not args.skip_embed:
        cache_path = str(Path(__file__).resolve().parent / ".pinecone_embedded_ids.json")
        embed_into_pinecone(all_questions, cache_path)

    print("Done.")


if __name__ == "__main__":
    main()
