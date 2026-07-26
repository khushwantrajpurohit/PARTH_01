import logging
from datetime import datetime, timedelta
from typing import List

from app.database import is_supabase_configured, get_supabase, memory_db, use_memory_for_user
from app.schemas.progress import (
    ProgressSummary,
    WeakTopic,
    ScoreTrend,
    SubjectBreakdown,
    StreakHistory,
    ExamSummary,
    DashboardResponse,
)
from app.orchestrators.ml_orchestrator import ml_orchestrator

logger = logging.getLogger(__name__)


def _get_user_attempts(user_id: str) -> List[dict]:
    if is_supabase_configured() and not use_memory_for_user(user_id):
        try:
            supabase = get_supabase()
            result = supabase.table("quiz_attempts").select("*").eq("user_id", user_id).execute()
            return result.data if result.data else []
        except Exception as e:
            logger.warning(f"Supabase quiz_attempts fetch failed, using memory: {e}")
    return [a for a in memory_db.attempts if a.get("user_id") == user_id]


def _get_user_diagnostics(user_id: str) -> List[dict]:
    if is_supabase_configured() and not use_memory_for_user(user_id):
        try:
            supabase = get_supabase()
            result = supabase.table("diagnostic_results").select("*").eq("user_id", user_id).execute()
            return result.data if result.data else []
        except Exception as e:
            logger.warning(f"Supabase diagnostic_results fetch failed, using memory: {e}")
    return [d for d in memory_db.diagnostic_results if d.get("user_id") == user_id]


def _get_topic_to_subject_map() -> dict[str, str]:
    """So we can roll a per-topic mastery score up into a per-subject figure."""
    if is_supabase_configured():
        supabase = get_supabase()
        result = supabase.table("syllabus_topics").select("*").execute()
        rows = result.data if result.data else []
    else:
        rows = memory_db.syllabus_topics
    return {row["topic"]: row["subject"] for row in rows}


def _calculate_streak(activity_dates: set[str]) -> tuple[int, int]:
    """Given a set of 'YYYY-MM-DD' strings the user was active on, return
    (current_streak, longest_streak) counted in consecutive days."""
    if not activity_dates:
        return 0, 0

    sorted_dates = sorted(
        datetime.strptime(d, "%Y-%m-%d") for d in activity_dates
    )

    longest = current = 1
    for i in range(1, len(sorted_dates)):
        if (sorted_dates[i] - sorted_dates[i - 1]).days == 1:
            current += 1
            longest = max(longest, current)
        else:
            current = 1

    today = datetime.utcnow().date()
    last_active = sorted_dates[-1].date()
    if (today - last_active).days > 1:
        current_streak = 0  # streak broken -- last activity wasn't today or yesterday
    else:
        current_streak = current

    return current_streak, longest


async def get_progress_summary(user_id: str) -> ProgressSummary:
    try:
        attempts = _get_user_attempts(user_id)
        diagnostics = _get_user_diagnostics(user_id)

        total_quizzes = len(attempts)
        avg_score = (
            sum(a.get("percentage", 0) for a in attempts) / total_quizzes
            if total_quizzes else 0.0
        )

        # Real mastery-based weak topics, from BKT -- not hardcoded.
        mastery = ml_orchestrator.get_mastery_scores(user_id)
        weak_topics = [
            WeakTopic(topic=topic, score=round(score, 2))
            for topic, score in sorted(mastery.items(), key=lambda kv: kv[1])
            if score < 0.6
        ][:5]

        # Score trend from actual quiz attempt timestamps, most recent 5 days
        # that have at least one attempt.
        by_day: dict[str, list[float]] = {}
        for a in attempts:
            ts = a.get("submitted_at") or a.get("created_at")
            if not ts:
                continue
            day = str(ts)[:10]
            by_day.setdefault(day, []).append(a.get("percentage", 0))
        score_trend = [
            ScoreTrend(date=day, score=round(sum(scores) / len(scores), 2))
            for day, scores in sorted(by_day.items())[-5:]
        ]

        # Subject breakdown: roll quiz-attempt topic scores up to subject level.
        topic_to_subject = _get_topic_to_subject_map()
        subject_scores: dict[str, list[float]] = {}
        for a in attempts:
            for tb in a.get("topic_breakdown", []):
                subject = topic_to_subject.get(tb.get("topic"), tb.get("topic", "Unknown"))
                pct = (tb["score"] / tb["total"] * 100) if tb.get("total") else 0
                subject_scores.setdefault(subject, []).append(pct)
        subject_breakdown = [
            SubjectBreakdown(
                subject=subject,
                percentage=round(sum(pcts) / len(pcts), 2),
                hours=round(len(pcts) * 0.5, 1),  # rough proxy: 30 min per attempt
            )
            for subject, pcts in subject_scores.items()
        ]

        activity_dates = {str(a.get("submitted_at") or "")[:10] for a in attempts if a.get("submitted_at")}
        activity_dates |= {str(d.get("created_at") or "")[:10] for d in diagnostics if d.get("created_at")}
        activity_dates.discard("")
        current_streak, longest_streak = _calculate_streak(activity_dates)

        streak_history = [
            StreakHistory(
                date=(datetime.utcnow() - timedelta(days=i)).strftime("%Y-%m-%d"),
                completed=(datetime.utcnow() - timedelta(days=i)).strftime("%Y-%m-%d") in activity_dates,
            )
            for i in range(6, -1, -1)
        ]

        total_study_hours = round(sum(sb.hours for sb in subject_breakdown), 1)

        return ProgressSummary(
            total_study_hours=total_study_hours,
            total_quizzes_taken=total_quizzes,
            average_quiz_score=round(avg_score, 2),
            current_streak=current_streak,
            longest_streak=longest_streak,
            weak_topics=weak_topics,
            score_trend=score_trend,
            subject_breakdown=subject_breakdown,
            streak_history=streak_history,
        )

    except Exception:
        logger.exception(f"Failed to get progress summary for user {user_id}")
        raise


async def get_exam_summary(user_id: str) -> ExamSummary:
    try:
        if is_supabase_configured() and not use_memory_for_user(user_id):
            supabase = get_supabase()
            result = supabase.table("users").select("*").eq("id", user_id).execute()
            user = result.data[0] if result.data else {}
        else:
            user = memory_db.users.get(user_id, {})

        exam = user.get("exam") or user.get("exam_target") or "GATE CSE"
        exam_date_str = user.get(
            "exam_date", (datetime.utcnow() + timedelta(days=180)).strftime("%Y-%m-%d")
        ) or (datetime.utcnow() + timedelta(days=180)).strftime("%Y-%m-%d")
        exam_date = (
            datetime.strptime(exam_date_str, "%Y-%m-%d")
            if isinstance(exam_date_str, str) else exam_date_str
        )
        days_remaining = max((exam_date - datetime.utcnow()).days, 0) if isinstance(exam_date, datetime) else 180

        summary = await get_progress_summary(user_id)
        mastery = ml_orchestrator.get_mastery_scores(user_id)

        total_topics = len(mastery) if mastery else 0
        topics_covered = sum(1 for score in mastery.values() if score >= 0.6)
        coverage_percentage = round((topics_covered / total_topics) * 100, 2) if total_topics else 0.0

        strong_areas = [t for t, s in mastery.items() if s >= 0.8][:5]
        weak_areas = [t for t, s in mastery.items() if s < 0.6][:5]

        # Simple, explainable readiness score -- not a black box: half from
        # syllabus coverage, half from average quiz performance. Documented
        # this way deliberately so it's easy to defend in a viva.
        readiness_score = round((coverage_percentage * 0.5) + (summary.average_quiz_score * 0.5), 2)

        recommendations = []
        if weak_areas:
            recommendations.append(f"Focus on {weak_areas[0]} — it has the lowest current mastery score.")
        if coverage_percentage < 50:
            recommendations.append("You're behind on syllabus coverage — consider increasing daily study hours.")
        if summary.current_streak == 0:
            recommendations.append("Your study streak has broken — try to study again today to restart it.")
        if not recommendations:
            recommendations.append("You're on track — keep up the current pace.")

        return ExamSummary(
            exam=exam,
            exam_date=exam_date_str,
            days_remaining=days_remaining,
            total_study_hours=summary.total_study_hours,
            topics_covered=topics_covered,
            total_topics=total_topics,
            coverage_percentage=coverage_percentage,
            average_quiz_score=summary.average_quiz_score,
            readiness_score=readiness_score,
            weak_areas=weak_areas,
            strong_areas=strong_areas,
            recommendations=recommendations,
        )

    except Exception:
        logger.exception(f"Failed to get exam summary for user {user_id}")
        raise


async def get_dashboard_stats(user_id: str) -> DashboardResponse:
    try:
        summary = await get_progress_summary(user_id)
        exam = await get_exam_summary(user_id)

        return DashboardResponse(
            message="Dashboard data retrieved successfully",
            stats={
                "total_study_hours": summary.total_study_hours,
                "total_quizzes_taken": summary.total_quizzes_taken,
                "average_quiz_score": summary.average_quiz_score,
                "current_streak": summary.current_streak,
                "days_remaining": exam.days_remaining,
                "coverage_percentage": exam.coverage_percentage,
                "readiness_score": exam.readiness_score,
                "weak_topics": [w.topic for w in summary.weak_topics],
            },
        )

    except Exception:
        logger.exception(f"Failed to get dashboard stats for user {user_id}")
        raise
