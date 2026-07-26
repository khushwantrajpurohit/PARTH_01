import logging
from typing import List, Optional

from app.database import is_supabase_configured, get_supabase, memory_db
from app.schemas.study import StudyTopicSummary, StudyTopicDetail, RelatedQuestion
from app.orchestrators.ml_orchestrator import ml_orchestrator
from app.orchestrators.llm_orchestrator import llm_orchestrator

logger = logging.getLogger(__name__)


def _get_syllabus_topics() -> List[dict]:
    if is_supabase_configured():
        supabase = get_supabase()
        result = supabase.table("syllabus_topics").select("*").execute()
        return result.data if result.data else []
    return list(memory_db.syllabus_topics)


async def list_study_topics(user_id: str) -> List[StudyTopicSummary]:
    topics = _get_syllabus_topics()
    mastery = ml_orchestrator.get_mastery_scores(user_id)
    return [
        StudyTopicSummary(
            subject=t["subject"], topic=t["topic"], weightage=t["weightage"],
            mastery=mastery.get(t["topic"]),
        )
        for t in topics
    ]


async def get_topic_detail(user_id: str, topic: str) -> StudyTopicDetail:
    try:
        topics = _get_syllabus_topics()
        match = next((t for t in topics if t["topic"] == topic), None)
        subject = match["subject"] if match else "Unknown"
        weightage = match["weightage"] if match else 0.0

        mastery = ml_orchestrator.get_mastery_scores(user_id)
        topic_mastery = mastery.get(topic)

        # RAG in action: retrieve real questions related to this topic for
        # the "practice with real GATE questions" section of the study page.
        retrieved = await llm_orchestrator.get_related_questions(topic, top_k=5)
        related_questions = [
            RelatedQuestion(
                id=r.get("id", ""),
                question_text=r.get("text", ""),
                difficulty=r.get("metadata", {}).get("difficulty", "medium"),
            )
            for r in retrieved if r.get("text")
        ]

        # Only call the LLM for an explanation if the student's mastery on
        # this topic is actually low -- no point spending a generation call
        # on a topic they already know well.
        explanation = None
        if topic_mastery is not None and topic_mastery < 0.6:
            try:
                explanation = await llm_orchestrator.explain_weakness(topic, user_id)
            except Exception:
                logger.warning(f"LLM explanation unavailable for topic '{topic}' "
                                f"(provider likely not configured yet)")

        return StudyTopicDetail(
            subject=subject, topic=topic, weightage=weightage,
            mastery=topic_mastery, explanation=explanation,
            related_questions=related_questions,
        )

    except Exception:
        logger.exception(f"Failed to get study topic detail for '{topic}'")
        raise
