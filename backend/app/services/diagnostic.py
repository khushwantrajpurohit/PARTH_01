import logging
import uuid
from typing import List

from app.database import is_supabase_configured, get_supabase, memory_db, use_memory_for_user
from app.schemas.diagnostic import (
    DiagnosticQuestion,
    DiagnosticQuestionsResponse,
    DiagnosticResult,
    SubjectBreakdown,
)
from app.data.diagnostic_bank import DIAGNOSTIC_QUESTIONS
from app.orchestrators.ml_orchestrator import ml_orchestrator

logger = logging.getLogger(__name__)

SAMPLE_QUESTIONS = [
    DiagnosticQuestion(id=q["id"], question=q["question"], options=q["options"],
                        subject=q["subject"], topic=q["topic"])
    for q in DIAGNOSTIC_QUESTIONS
]

CORRECT_ANSWERS: dict[str, int] = {q["id"]: q["correct"] for q in DIAGNOSTIC_QUESTIONS}
SUBJECT_MAP: dict[str, str] = {q["id"]: q["subject"] for q in DIAGNOSTIC_QUESTIONS}
TOPIC_MAP: dict[str, str] = {q["id"]: q["topic"] for q in DIAGNOSTIC_QUESTIONS}


def create_diagnostic_questions() -> DiagnosticQuestionsResponse:
    return DiagnosticQuestionsResponse(questions=SAMPLE_QUESTIONS)


async def submit_diagnostic(user_id: str, answers: List[dict]) -> DiagnosticResult:
    try:
        score = 0
        total = len(CORRECT_ANSWERS)
        subject_scores: dict[str, dict] = {}

        for answer in answers:
            qid = answer.get("question_id")
            user_ans = answer.get("answer")
            correct = CORRECT_ANSWERS.get(qid)
            is_correct = correct is not None and user_ans == correct
            if is_correct:
                score += 1

            subject = SUBJECT_MAP.get(qid, "Unknown")
            if subject not in subject_scores:
                subject_scores[subject] = {"score": 0, "total": 0}
            subject_scores[subject]["total"] += 1
            if is_correct:
                subject_scores[subject]["score"] += 1

            # Feed this diagnostic answer into the student's per-topic BKT
            # mastery state (real topic name, not the question id).
            topic = TOPIC_MAP.get(qid, subject)
            ml_orchestrator.update_mastery(user_id, topic, is_correct)

        percentage = round((score / total) * 100, 2) if total else 0.0

        subject_breakdown = [
            SubjectBreakdown(subject=s, score=v["score"], total=v["total"])
            for s, v in subject_scores.items()
        ]

        result = DiagnosticResult(
            score=score,
            total=total,
            percentage=percentage,
            subject_breakdown=subject_breakdown,
        )

        record = {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "score": score,
            "total": total,
            "percentage": percentage,
            "subject_breakdown": [s.model_dump() for s in subject_breakdown],
        }
        saved_to_db = False
        if is_supabase_configured() and not use_memory_for_user(user_id):
            try:
                supabase = get_supabase()
                supabase.table("diagnostic_results").insert(record).execute()
                saved_to_db = True
            except Exception as db_err:
                logger.warning(f"Supabase diagnostic_results insert failed, using memory: {db_err}")
        if not saved_to_db:
            memory_db.diagnostic_results.append(record)

        return result

    except Exception:
        logger.exception(f"Failed to submit diagnostic for user {user_id}")
        raise
