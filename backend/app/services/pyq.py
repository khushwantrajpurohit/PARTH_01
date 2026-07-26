import logging
import uuid
from datetime import datetime
from typing import List, Optional

from app.database import is_supabase_configured, get_supabase, memory_db, use_memory_for_user
from app.schemas.pyq import (
    PYQTopicSummary,
    PYQQuestionOut,
    PYQTopicQuestionsResponse,
    PYQAttemptRequest,
    PYQAttemptResponse,
)
from app.orchestrators.ml_orchestrator import ml_orchestrator

logger = logging.getLogger(__name__)


def _get_all_pyq_questions() -> List[dict]:
    if is_supabase_configured():
        supabase = get_supabase()
        result = supabase.table("pyq_questions").select("*").execute()
        return result.data if result.data else []
    return list(memory_db.pyq_questions)


def _get_question_by_id(pyq_id: str) -> Optional[dict]:
    for q in _get_all_pyq_questions():
        if q.get("id") == pyq_id:
            return q
    return None


async def list_topics_with_questions() -> List[PYQTopicSummary]:
    """Used by the frontend to build the 'choose a topic to practice' list."""
    questions = _get_all_pyq_questions()
    counts: dict[tuple, int] = {}
    for q in questions:
        key = (q["subject"], q["topic"])
        counts[key] = counts.get(key, 0) + 1

    return [
        PYQTopicSummary(subject=subject, topic=topic, question_count=count)
        for (subject, topic), count in sorted(counts.items())
    ]


async def get_questions_for_topic(topic: str) -> PYQTopicQuestionsResponse:
    questions = [q for q in _get_all_pyq_questions() if q.get("topic") == topic]
    return PYQTopicQuestionsResponse(
        topic=topic,
        questions=[
            PYQQuestionOut(
                id=q["id"], subject=q["subject"], topic=q["topic"],
                difficulty=q.get("difficulty", "medium"),
                question_text=q["question_text"],
            )
            for q in questions
        ],
    )


async def record_attempt(user_id: str, pyq_id: str, data: PYQAttemptRequest) -> PYQAttemptResponse:
    """PYQ practice is self-assessed (no answer key in the dataset yet -- see
    the master plan). The student marks whether they got it right, and that
    self-assessment feeds into BKT the same way a graded answer would."""
    try:
        question = _get_question_by_id(pyq_id)
        if not question:
            raise ValueError(f"PYQ question {pyq_id} not found")

        record = {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "pyq_id": pyq_id,
            "self_marked_correct": data.self_marked_correct,
            "attempted_at": datetime.utcnow().isoformat(),
        }
        if is_supabase_configured() and not use_memory_for_user(user_id):
            supabase = get_supabase()
            supabase.table("pyq_attempts").insert(record).execute()
        else:
            memory_db.pyq_attempts.append(record)

        new_mastery = ml_orchestrator.update_mastery(
            user_id, question["topic"], data.self_marked_correct
        )

        return PYQAttemptResponse(success=True, updated_mastery=round(new_mastery, 3))

    except Exception:
        logger.exception(f"Failed to record PYQ attempt for user {user_id}, question {pyq_id}")
        raise
