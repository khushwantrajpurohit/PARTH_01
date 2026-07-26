import logging
import uuid
from datetime import datetime, timedelta
from typing import List

from app.database import is_supabase_configured, get_supabase, memory_db, use_memory_for_user
from app.data.gate_cse_syllabus import SUBJECT_ROTATION
from app.schemas.roadmap import (
    RoadmapResponse,
    RoadmapDay,
    RoadmapTopic,
    TodayPlanResponse,
    TodayPlan,
    TodayTopic,
)

logger = logging.getLogger(__name__)


def _get_syllabus_topics() -> List[dict]:
    """Read the real syllabus (populated by scripts/load_dataset.py) rather
    than a hardcoded subject list. Falls back to an empty list if the loader
    hasn't been run yet -- callers should handle that gracefully rather than
    silently reverting to placeholder content."""
    if is_supabase_configured():
        supabase = get_supabase()
        result = supabase.table("syllabus_topics").select("*").execute()
        return result.data if result.data else []
    return list(memory_db.syllabus_topics)


def _topics_by_subject(syllabus: List[dict]) -> dict[str, List[str]]:
    by_subject: dict[str, List[str]] = {}
    for row in syllabus:
        by_subject.setdefault(row["subject"], []).append(row["topic"])
    return by_subject


async def generate_roadmap(user_id: str) -> RoadmapResponse:
    try:
        user = memory_db.users.get(user_id, {})
        if is_supabase_configured() and not use_memory_for_user(user_id):
            supabase = get_supabase()
            result = supabase.table("users").select("*").eq("id", user_id).execute()
            if result.data:
                user = result.data[0]
        hours_per_day = user.get("hours_per_day") or 4

        syllabus = _get_syllabus_topics()
        by_subject = _topics_by_subject(syllabus)

        if not by_subject:
            logger.warning(
                "No syllabus_topics found -- run scripts/load_dataset.py first. "
                "Generating an empty roadmap."
            )
            return RoadmapResponse(days=[])

        subjects_in_rotation = [s for s in SUBJECT_ROTATION if s in by_subject] or list(by_subject.keys())

        days: List[RoadmapDay] = []
        total_days = 30
        for day_num in range(1, total_days + 1):
            subject = subjects_in_rotation[(day_num - 1) % len(subjects_in_rotation)]
            topics_for_subject = by_subject.get(subject, ["General Review"])
            topic_title = topics_for_subject[(day_num - 1) % len(topics_for_subject)]

            topic = RoadmapTopic(
                id=str(uuid.uuid4()),
                title=topic_title,
                subject=subject,
                estimated_minutes=hours_per_day * 60 // 2,
                completed=False,
            )

            day = RoadmapDay(
                date=(datetime.utcnow() + timedelta(days=day_num - 1)).strftime("%Y-%m-%d"),
                day_number=day_num,
                topics=[topic],
                status="pending",
            )
            days.append(day)

        if is_supabase_configured() and not use_memory_for_user(user_id):
            try:
                supabase = get_supabase()
                for day in days:
                    supabase.table("roadmap_days").upsert({
                        "user_id": user_id,
                        "date": day.date,
                        "day_number": day.day_number,
                        "topics": [t.model_dump() for t in day.topics],
                        "status": day.status,
                    }).execute()
            except Exception as db_err:
                logger.warning(f"Supabase roadmap_days upsert failed, using memory: {db_err}")
                memory_db.roadmap_days[user_id] = [day.model_dump() for day in days]
        else:
            memory_db.roadmap_days[user_id] = [day.model_dump() for day in days]

        return RoadmapResponse(days=days)

    except Exception:
        logger.exception(f"Failed to generate roadmap for user {user_id}")
        raise


async def get_today_plan(user_id: str) -> TodayPlanResponse:
    try:
        today_str = datetime.utcnow().strftime("%Y-%m-%d")
        days_data = []

        if is_supabase_configured() and not use_memory_for_user(user_id):
            try:
                supabase = get_supabase()
                result = supabase.table("roadmap_days").select("*").eq("user_id", user_id).order("day_number").execute()
                days_data = result.data if result.data else []
            except Exception as db_err:
                logger.warning(f"Supabase roadmap_days fetch failed in get_today_plan, using memory: {db_err}")
                days_data = memory_db.roadmap_days.get(user_id, [])
        else:
            days_data = memory_db.roadmap_days.get(user_id, [])

        today_day = None
        for day in days_data:
            if isinstance(day, dict) and day.get("date") == today_str:
                today_day = day
                break

        if not today_day:
            return TodayPlanResponse(
                plan=TodayPlan(date=today_str, topics=[], total_study_time=0, completed=False)
            )

        topics = [
            TodayTopic(
                id=t["id"], title=t["title"], subject=t["subject"],
                estimated_minutes=t["estimated_minutes"],
                completed=t.get("completed", False), type="study",
            )
            for t in today_day.get("topics", [])
        ]

        total_study_time = sum(t.estimated_minutes for t in topics)
        all_completed = all(t.completed for t in topics) if topics else False

        return TodayPlanResponse(
            plan=TodayPlan(date=today_str, topics=topics, total_study_time=total_study_time, completed=all_completed)
        )

    except Exception:
        logger.exception(f"Failed to get today plan for user {user_id}")
        raise


async def complete_topic(user_id: str, topic_id: str) -> TodayPlanResponse:
    try:
        today_str = datetime.utcnow().strftime("%Y-%m-%d")
        days_data = []

        if is_supabase_configured() and not use_memory_for_user(user_id):
            supabase = get_supabase()
            result = supabase.table("roadmap_days").select("*").eq("user_id", user_id).order("day_number").execute()
            days_data = result.data if result.data else []
        else:
            days_data = memory_db.roadmap_days.get(user_id, [])

        today_day = None
        for day in days_data:
            if isinstance(day, dict) and day.get("date") == today_str:
                today_day = day
                break

        if not today_day:
            raise ValueError(f"No plan found for today ({today_str})")

        updated = False
        for topic in today_day.get("topics", []):
            if topic["id"] == topic_id:
                topic["completed"] = True
                updated = True
                break

        if not updated:
            raise ValueError(f"Topic {topic_id} not found in today's plan")

        if is_supabase_configured():
            supabase = get_supabase()
            supabase.table("roadmap_days").update({
                "topics": today_day["topics"],
                "status": "completed" if all(t["completed"] for t in today_day["topics"]) else "in_progress",
            }).eq("user_id", user_id).eq("date", today_str).execute()
        else:
            memory_db.roadmap_days[user_id] = days_data

        topics = [
            TodayTopic(
                id=t["id"], title=t["title"], subject=t["subject"],
                estimated_minutes=t["estimated_minutes"],
                completed=t.get("completed", False), type="study",
            )
            for t in today_day.get("topics", [])
        ]

        total_study_time = sum(t.estimated_minutes for t in topics)
        all_completed = all(t.completed for t in topics)

        return TodayPlanResponse(
            plan=TodayPlan(date=today_str, topics=topics, total_study_time=total_study_time, completed=all_completed)
        )

    except Exception:
        logger.exception(f"Failed to complete topic {topic_id} for user {user_id}")
        raise
