from typing import Optional
from app.ml.bkt import BKT
from app.ml.irt import IRT
from app.ml.rank_predictor import RankPredictor
from app.ml.sm2 import sm2_calculate
from app.ml.bandit import ContextualBandit
from app.ml.dropout import DropoutPredictor
from app.ml.feature_store import FeatureStore
from app.ml.model_registry import ModelRegistry
from app.database import is_supabase_configured, get_supabase, memory_db, use_memory_for_user


class MLOrchestrator:
    """
    IMPORTANT: this class is a process-wide singleton (see `ml_orchestrator`
    at the bottom of this file), so it must NOT hold any per-student mutable
    state directly as instance attributes -- that was the bug in the previous
    version (`self.bkt = BKT()` was a single instance shared by every student
    on the server). Mastery state is now loaded/saved per user_id on every
    call instead.
    """

    def __init__(self):
        self.irt = IRT()
        self.rank_predictor = RankPredictor()
        self.bandit = ContextualBandit()
        self.dropout = DropoutPredictor()
        self.feature_store = FeatureStore()
        self.registry = ModelRegistry()
        self._bandit_seeded = False
        self._load_trained_models()

    def _load_trained_models(self):
        """Load pretrained dropout/rank-predictor artifacts if they exist
        (produced by the notebooks + ModelRegistry.save_model). Falls back
        silently to the untrained default if nothing has been trained yet."""
        try:
            self.dropout = self.registry.load_model("dropout_classifier")
        except Exception:
            pass
        try:
            self.rank_predictor = self.registry.load_model("rank_predictor")
        except Exception:
            pass

    def _seed_bandit_if_needed(self, db=None):
        if self._bandit_seeded:
            return
        from app.data.gate_cse_syllabus import SUBJECT_WEIGHTAGE
        for i, (subject, weight) in enumerate(SUBJECT_WEIGHTAGE.items()):
            # Simple feature vector: [weightage, subject_index] -- replace
            # with richer features (avg difficulty, days since last studied,
            # etc.) once you're tracking them per topic.
            self.bandit.add_topic(subject, [weight, i])
        self._bandit_seeded = True

    # ---- per-user BKT state -------------------------------------------------

    def _load_user_mastery_state(self, user_id: str) -> dict:
        if is_supabase_configured() and not use_memory_for_user(user_id):
            supabase = get_supabase()
            try:
                result = supabase.table("topic_mastery").select("*").eq("user_id", user_id).execute()
                if result.data:
                    return result.data[0]
            except Exception:
                import logging
                logging.getLogger(__name__).info(
                    f"Supabase topic_mastery query failed for user {user_id}, using memory fallback"
                )
            return {}
        return memory_db.mastery.get(user_id, {})

    def _save_user_mastery_state(self, user_id: str, bkt: BKT):
        payload = {
            "mastery": bkt.get_all_mastery(),
            "transit": dict(bkt._transit),
        }
        saved_to_db = False
        if is_supabase_configured() and not use_memory_for_user(user_id):
            try:
                supabase = get_supabase()
                supabase.table("topic_mastery").upsert({
                    "user_id": user_id,
                    **payload,
                }).execute()
                saved_to_db = True
            except Exception as e:
                import logging
                logging.getLogger(__name__).warning(
                    f"Supabase topic_mastery upsert failed, using memory fallback: {e}"
                )
        if not saved_to_db:
            memory_db.mastery[user_id] = payload

    def _get_user_bkt(self, user_id: str) -> BKT:
        bkt = BKT()
        state = self._load_user_mastery_state(user_id)
        if state:
            bkt._mastery = dict(state.get("mastery", {}))
            bkt._transit = dict(state.get("transit", {}))
        return bkt

    # ---- public API (same method names as before, now user-scoped) --------

    def get_mastery_scores(self, user_id: str, db=None) -> dict:
        bkt = self._get_user_bkt(user_id)
        return bkt.get_all_mastery()

    def update_mastery(self, user_id: str, topic_id: str, is_correct: bool, db=None) -> float:
        bkt = self._get_user_bkt(user_id)
        new_mastery = bkt.update(topic_id, is_correct)
        self._save_user_mastery_state(user_id, bkt)
        return new_mastery

    def predict_rank(self, features: list) -> dict:
        return self.rank_predictor.predict([features])

    def recommend_next_topic(self, user_features: list, db=None) -> str:
        self._seed_bandit_if_needed(db)
        return self.bandit.select_topic(user_features)

    def record_topic_outcome(self, topic_id: str, reward: float):
        """Call this after a student finishes studying/quizzing a topic so the
        bandit actually learns from real usage over time (e.g. reward = quiz
        score achieved on that topic, normalized 0-1)."""
        self._seed_bandit_if_needed()
        self.bandit.update_reward(topic_id, reward)

    def calculate_review(self, quality: int, repetitions: int, interval: int, ease: float) -> dict:
        new_interval, new_reps, new_ease = sm2_calculate(quality, repetitions, interval, ease)
        return {
            "interval": new_interval,
            "repetitions": new_reps,
            "ease_factor": new_ease,
        }

    def assess_dropout_risk(self, features: list) -> dict:
        return self.dropout.predict_risk(features)

    def get_student_insights(self, student_id: str, db=None) -> dict:
        features = self.feature_store.get_student_features(student_id, db)
        mastery = self.get_mastery_scores(student_id, db)
        weak_topics = [
            {"topic": tid, "mastery": score}
            for tid, score in mastery.items()
            if score < 0.6
        ]
        weak_topics.sort(key=lambda x: x["mastery"])
        return {
            "mastery_scores": mastery,
            "weak_topics": weak_topics[:5],
            "strong_topics": [
                {"topic": tid, "mastery": score}
                for tid, score in mastery.items()
                if score >= 0.8
            ],
            "features": features,
            "dropout_risk": self.assess_dropout_risk(list(features.values())),
            "recommended_topic": self.recommend_next_topic(list(features.values()), db),
        }


ml_orchestrator = MLOrchestrator()
