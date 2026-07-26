import logging
import uuid
from datetime import datetime, timedelta
from typing import List, Optional

from app.database import is_supabase_configured, get_supabase, memory_db, use_memory_for_user
from app.ml.sm2 import sm2_calculate

logger = logging.getLogger(__name__)


class RevisionItem:
    def __init__(
        self,
        id: str,
        user_id: str,
        topic: str,
        subject: str,
        question: str,
        due_date: str,
        interval: int = 0,
        repetitions: int = 0,
        ease_factor: float = 2.5,
    ):
        self.id = id
        self.user_id = user_id
        self.topic = topic
        self.subject = subject
        self.question = question
        self.due_date = due_date
        self.interval = interval
        self.repetitions = repetitions
        self.ease_factor = ease_factor

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "user_id": self.user_id,
            "topic": self.topic,
            "subject": self.subject,
            "question": self.question,
            "due_date": self.due_date,
            "interval": self.interval,
            "repetitions": self.repetitions,
            "ease_factor": self.ease_factor,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "RevisionItem":
        return cls(
            id=data["id"],
            user_id=data["user_id"],
            topic=data["topic"],
            subject=data["subject"],
            question=data.get("question", ""),
            due_date=data["due_date"],
            interval=data.get("interval", 0),
            repetitions=data.get("repetitions", 0),
            ease_factor=data.get("ease_factor", 2.5),
        )


def _build_seed_revision_topics() -> list[dict]:
    """Seed each new user's first revision items from the real GATE CSE
    diagnostic bank (subject/topic/question all real) instead of a hardcoded
    JEE/NEET placeholder list. Picks one item per subject so the first
    revision cycle spans the whole syllabus rather than repeating one area."""
    from app.data.diagnostic_bank import DIAGNOSTIC_QUESTIONS

    seen_subjects: set = set()
    seeds = []
    for q in DIAGNOSTIC_QUESTIONS:
        if q["subject"] in seen_subjects:
            continue
        seen_subjects.add(q["subject"])
        seeds.append({
            "topic": q["topic"],
            "subject": q["subject"],
            "question": q["question"],
        })
    return seeds


SEED_REVISION_TOPICS = _build_seed_revision_topics()


def _get_revision_items(user_id: str) -> List[dict]:
    if is_supabase_configured() and not use_memory_for_user(user_id):
        try:
            supabase = get_supabase()
            result = supabase.table("revision_items").select("*").eq("user_id", user_id).execute()
            return result.data if result.data else []
        except Exception as e:
            logger.warning(f"Supabase revision_items fetch failed, using memory: {e}")
    return [item for item in memory_db.revision_items if item["user_id"] == user_id]


def _ensure_seed_items(user_id: str):
    existing = _get_revision_items(user_id)
    if existing:
        return

    today = datetime.utcnow()
    items = []
    for i, seed in enumerate(SEED_REVISION_TOPICS):
        item = RevisionItem(
            id=str(uuid.uuid4()),
            user_id=user_id,
            topic=seed["topic"],
            subject=seed["subject"],
            question=seed["question"],
            due_date=(today + timedelta(days=i)).strftime("%Y-%m-%d"),
        )
        items.append(item)

    if is_supabase_configured() and not use_memory_for_user(user_id):
        try:
            supabase = get_supabase()
            supabase.table("revision_items").insert([item.to_dict() for item in items]).execute()
            return
        except Exception as e:
            logger.warning(f"Supabase revision_items seed insert failed, using memory: {e}")
    for item in items:
        memory_db.revision_items.append(item.to_dict())


def get_due_items(user_id: str) -> List[RevisionItem]:
    try:
        _ensure_seed_items(user_id)

        today_str = datetime.utcnow().strftime("%Y-%m-%d")
        items_data = _get_revision_items(user_id)

        due = [
            RevisionItem.from_dict(item)
            for item in items_data
            if item.get("due_date", today_str) <= today_str
        ]

        return due

    except Exception as e:
        logger.exception(f"Failed to get due revision items for user {user_id}")
        raise


def submit_review(item_id: str, quality: int, user_id: Optional[str] = None) -> RevisionItem:
    try:
        if quality < 0 or quality > 5:
            raise ValueError(f"Quality must be between 0 and 5, got {quality}")

        item_data = None
        if is_supabase_configured() and not (user_id and use_memory_for_user(user_id)):
            supabase = get_supabase()
            result = supabase.table("revision_items").select("*").eq("id", item_id).execute()
            if result.data:
                item_data = result.data[0]
        else:
            for item in memory_db.revision_items:
                if item["id"] == item_id:
                    item_data = item
                    break

        if not item_data:
            raise ValueError(f"Revision item {item_id} not found")

        item = RevisionItem.from_dict(item_data)

        new_interval, new_repetitions, new_ease = sm2_calculate(
            quality=quality,
            repetitions=item.repetitions,
            previous_interval=item.interval,
            previous_ease_factor=item.ease_factor,
        )

        item.interval = new_interval
        item.repetitions = new_repetitions
        item.ease_factor = new_ease
        item.due_date = (datetime.utcnow() + timedelta(days=new_interval)).strftime("%Y-%m-%d")

        if is_supabase_configured() and not (user_id and use_memory_for_user(user_id)):
            supabase = get_supabase()
            supabase.table("revision_items").update({
                "interval": item.interval,
                "repetitions": item.repetitions,
                "ease_factor": item.ease_factor,
                "due_date": item.due_date,
            }).eq("id", item_id).execute()
        else:
            for i, existing in enumerate(memory_db.revision_items):
                if existing["id"] == item_id:
                    memory_db.revision_items[i] = item.to_dict()
                    break

        return item

    except Exception as e:
        logger.exception(f"Failed to submit review for item {item_id}")
        raise


async def review_item(user_id: str, item_id: str) -> RevisionItem:
    quality = 3
    return submit_review(item_id, quality, user_id)
