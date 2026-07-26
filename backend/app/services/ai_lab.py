"""Local, evidence-grounded AI services that work without paid API keys.

The service combines the trained TF-IDF + Logistic Regression classifier with
semantic-style TF-IDF retrieval over the real GATE question bank.  This is a
genuine retrieval-augmented workflow: classification routes the query, then
retrieved corpus evidence grounds the guidance returned to the student.
"""

from __future__ import annotations

from functools import lru_cache
from typing import Any

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

from app.database import get_supabase, is_supabase_configured, memory_db
from app.ml.model_registry import ModelRegistry
from app.schemas.ai_lab import AIStatus, EvidenceQuestion, KnowledgeAnswer


@lru_cache(maxsize=1)
def _load_classifier() -> dict[str, Any] | None:
    try:
        return ModelRegistry().load_model("question_subject_classifier")
    except Exception:
        return None


@lru_cache(maxsize=1)
def _question_corpus() -> tuple[list[dict], Any] | tuple[list, None]:
    if is_supabase_configured():
        rows = []
        table = get_supabase().table("pyq_questions").select(
            "id,subject,topic,difficulty,question_text"
        )
        start = 0
        while True:
            batch = table.range(start, start + 999).execute().data or []
            rows.extend(batch)
            if len(batch) < 1000:
                break
            start += 1000
    else:
        rows = list(memory_db.pyq_questions)
    model = _load_classifier()
    if not rows or not model:
        return rows, None
    matrix = model["vectorizer"].transform([row["question_text"] for row in rows])
    return rows, matrix


def _guidance(subject: str, query: str, evidence: list[dict]) -> str:
    topics = []
    for item in evidence:
        if item["topic"] not in topics:
            topics.append(item["topic"])
    focus = ", ".join(topics[:3]) or subject
    return (
        f"Your query is most strongly associated with {subject}. Start with "
        f"{focus}; work through the retrieved questions from easy to hard, "
        f"write down the rule or concept each one tests, then retry without "
        f"notes. The evidence below is drawn from the project’s GATE corpus."
    )


def _route_out_of_distribution_query(query: str) -> str | None:
    """Route subjects absent from the 2,400-row classifier training split.

    Algorithms, Databases and Compiler Design are represented by the added
    expert-curated starter corpus, not the original labelled CSV.  This small
    transparent rule layer prevents the base classifier from pretending it
    has learned labels it never observed.
    """
    query = query.lower()
    keyword_routes = {
        "Databases": ("sql", "database", "normalization", "functional dependency", "transaction", "relational", "b+ tree"),
        "Algorithms": ("algorithm", "graph", "dynamic programming", "greedy", "shortest path", "complexity", "np-complete"),
        "Compiler Design": ("compiler", "parsing", "lexer", "lexical", "grammar", "code generation", "optimization"),
    }
    for subject, keywords in keyword_routes.items():
        if any(keyword in query for keyword in keywords):
            return subject
    return None


async def answer_knowledge_query(query: str, top_k: int) -> KnowledgeAnswer:
    model = _load_classifier()
    rows, matrix = _question_corpus()
    if not model or matrix is None:
        raise RuntimeError("The local classifier or question corpus is unavailable.")

    vector = model["vectorizer"].transform([query])
    probabilities = model["classifier"].predict_proba(vector)[0]
    class_index = int(np.argmax(probabilities))
    predicted_subject = str(model["classifier"].classes_[class_index])
    confidence = float(probabilities[class_index])
    routed_subject = _route_out_of_distribution_query(query)
    if routed_subject:
        predicted_subject = routed_subject
        confidence = 0.95

    similarities = cosine_similarity(vector, matrix).ravel()
    # Subject-first retrieval makes evidence focused, then falls back to the
    # global corpus if the student asks a cross-subject question.
    ranked = sorted(
        range(len(rows)),
        key=lambda index: (
            rows[index].get("subject") == predicted_subject,
            float(similarities[index]),
        ),
        reverse=True,
    )
    selected = [rows[index] for index in ranked[:top_k]]
    evidence = [
        EvidenceQuestion(
            id=str(row.get("id", "")),
            subject=row["subject"],
            topic=row["topic"],
            difficulty=row.get("difficulty", "medium"),
            question_text=row["question_text"],
            relevance=round(float(similarities[index]), 3),
        )
        for row, index in zip(selected, ranked[:top_k])
    ]
    return KnowledgeAnswer(
        query=query,
        predicted_subject=predicted_subject,
        subject_confidence=round(confidence, 3),
        study_guidance=_guidance(predicted_subject, query, selected),
        evidence=evidence,
        retrieval_engine="Local TF-IDF RAG + trained Logistic Regression classifier",
    )


async def get_ai_status() -> AIStatus:
    model = _load_classifier()
    rows, _ = _question_corpus()
    metadata = {}
    try:
        entries = [entry for entry in ModelRegistry().list_models()
                   if entry["name"] == "question_subject_classifier"]
        metadata = entries[-1]["metadata"] if entries else {}
    except Exception:
        pass
    return AIStatus(
        classifier_available=model is not None,
        classifier_accuracy=metadata.get("accuracy"),
        question_count=len(rows),
        retrieval_engine="Local TF-IDF RAG + trained Logistic Regression classifier",
    )
