from typing import Optional
from app.config import settings
import logging

logger = logging.getLogger(__name__)

_supabase: Optional[object] = None


def get_supabase():
    global _supabase
    if _supabase is None:
        try:
            from supabase import create_client
            _supabase = create_client(
                settings.SUPABASE_URL,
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
        return create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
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


def is_supabase_configured() -> bool:
    return bool(settings.SUPABASE_URL and settings.SUPABASE_SERVICE_KEY)
