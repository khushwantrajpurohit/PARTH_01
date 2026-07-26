from datetime import datetime, timezone


class FeatureStore:
    @staticmethod
    def get_student_features(student_id: str, db) -> dict:
        if not db:
            return {
                "accuracy": 0.0,
                "avg_time_per_question": 0.0,
                "streak": 0,
                "recency_days": 0,
                "total_attempts": 0,
                "topics_covered": 0,
            }
        attempts = list(db.get("attempts", {}).get(student_id, []))
        if not attempts:
            return {
                "accuracy": 0.0,
                "avg_time_per_question": 0.0,
                "streak": 0,
                "recency_days": 0,
                "total_attempts": 0,
                "topics_covered": 0,
            }

        total = len(attempts)
        correct = sum(1 for a in attempts if a.get("is_correct"))
        accuracy = correct / total if total > 0 else 0.0

        times = [a.get("time_taken", 0) for a in attempts if a.get("time_taken")]
        avg_time = sum(times) / len(times) if times else 0.0

        streak = 0
        for a in reversed(attempts):
            if a.get("is_correct"):
                streak += 1
            else:
                break

        now = datetime.now(timezone.utc)
        timestamps = [
            a.get("created_at") for a in attempts if a.get("created_at")
        ]
        if timestamps:
            latest = max(timestamps)
            if isinstance(latest, str):
                latest = datetime.fromisoformat(latest)
            recency = (now - latest).days
        else:
            recency = 0

        topics = set(a.get("topic_id") for a in attempts if a.get("topic_id"))

        return {
            "accuracy": round(accuracy, 4),
            "avg_time_per_question": round(avg_time, 2),
            "streak": streak,
            "recency_days": recency,
            "total_attempts": total,
            "topics_covered": len(topics),
        }

    @staticmethod
    def get_quiz_features(quiz_id: str, db) -> dict:
        if not db:
            return {
                "total_questions": 0,
                "avg_difficulty": 0.0,
                "topics": [],
                "avg_score": 0.0,
                "completion_rate": 0.0,
            }
        quiz = db.get("quizzes", {}).get(quiz_id)
        if not quiz:
            return {
                "total_questions": 0,
                "avg_difficulty": 0.0,
                "topics": [],
                "avg_score": 0.0,
                "completion_rate": 0.0,
            }

        questions = quiz.get("questions", [])
        total_q = len(questions)
        avg_diff = (
            sum(q.get("difficulty", 0) for q in questions) / total_q
            if total_q > 0
            else 0.0
        )
        topics = list(set(q.get("topic_id") for q in questions if q.get("topic_id")))

        submissions = quiz.get("submissions", [])
        if submissions:
            scores = [s.get("score", 0) for s in submissions]
            avg_score = sum(scores) / len(scores)
            completed = sum(1 for s in submissions if s.get("completed"))
            completion_rate = completed / len(submissions)
        else:
            avg_score = 0.0
            completion_rate = 0.0

        return {
            "total_questions": total_q,
            "avg_difficulty": round(avg_diff, 4),
            "topics": topics,
            "avg_score": round(avg_score, 4),
            "completion_rate": round(completion_rate, 4),
        }
