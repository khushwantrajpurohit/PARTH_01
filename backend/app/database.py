from typing import Optional
from app.config import settings
import logging

logger = logging.getLogger(__name__)

_supabase: Optional[object] = None


def _supabase_base_url(url: str) -> str:
    """Accept either the Supabase project URL or its REST endpoint URL."""
    return url.rstrip("/").removesuffix("/rest/v1")


def get_supabase():
    global _supabase
    if _supabase is None:
        try:
            from supabase import create_client
            _supabase = create_client(
                _supabase_base_url(settings.SUPABASE_URL),
                settings.SUPABASE_SERVICE_KEY,
            )
            logger.info("Supabase client initialized")
        except ImportError:
            logger.warning("Supabase package not installed")
            _supabase = None
        except Exception as e:
            logger.warning(f"Failed to initialize Supabase: {e}")
            _supabase = None
    return _supabase


def get_supabase_anon():
    try:
        from supabase import create_client
        return create_client(_supabase_base_url(settings.SUPABASE_URL), settings.SUPABASE_ANON_KEY)
    except ImportError:
        return None


# In-memory fallback when Supabase is not configured
import json
from datetime import datetime, timedelta
from typing import Optional

class MemoryDB:
    def __init__(self):
        self.users: dict = {}
        self.attempts: list = []
        self.quizzes: list = []
        self.roadmap_days: dict = {}
        self.revision_items: list = []
        self.progress_snapshots: list = []
        self.diagnostic_results: list = []
        self.mentor_chats: list = []

        # Populated by scripts/load_dataset.py
        self.syllabus_topics: list = []
        self.pyq_questions: list = []
        self.pyq_attempts: list = []

        # Per-user BKT mastery state -- keyed by user_id, each value is
        # {"mastery": {...}, "transit": {...}}. See ml_orchestrator.py; this
        # replaces the old single shared BKT instance that mixed all users
        # together.
        self.mastery: dict = {}

    def _next_id(self) -> str:
        import uuid
        return str(uuid.uuid4())


memory_db = MemoryDB()


def _seed_local_gate_content() -> None:
    """Keep the no-credentials demo usable before the full CSV is loaded.

    The loader replaces these starter rows with the complete question bank
    when Supabase (or a local dataset) is configured.
    """
    from app.data.gate_cse_syllabus import SUBJECT_WEIGHTAGE, GAP_SUBJECT_TOPICS
    from app.data.supplementary_questions import SUPPLEMENTARY_QUESTIONS
    import uuid

    memory_db.pyq_questions = [
        {**question, "id": str(uuid.uuid4()), "source": "starter"}
        for question in SUPPLEMENTARY_QUESTIONS
    ]
    memory_db.syllabus_topics = [
        {
            "id": str(uuid.uuid4()),
            "subject": subject,
            "topic": topic,
            "weightage": round(SUBJECT_WEIGHTAGE[subject] / len(topics), 3),
        }
        for subject, topics in GAP_SUBJECT_TOPICS.items()
        for topic in topics
    ]


_seed_local_gate_content()


def use_memory_for_user(user_id: str) -> bool:
    """Fallback-auth users have no corresponding Supabase users row.

    Shared content (syllabus/PYQs) can still come from Supabase, but their
    attempts, progress, and mastery must remain in the in-process store.
    """
    return user_id in memory_db.users


def is_supabase_configured() -> bool:
    return bool(settings.SUPABASE_URL and settings.SUPABASE_SERVICE_KEY)
