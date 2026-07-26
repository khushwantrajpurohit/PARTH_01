import logging
import uuid
from datetime import datetime
from typing import List, Optional

from app.database import is_supabase_configured, get_supabase, memory_db, use_memory_for_user
from app.schemas.quiz import (
    Quiz,
    QuizQuestion,
    QuizResult,
    QuizGenerateRequest,
    QuizSubmitRequest,
    AnswerDetail,
    TopicBreakdown,
)
from app.orchestrators.ml_orchestrator import ml_orchestrator
from app.orchestrators.llm_orchestrator import llm_orchestrator

logger = logging.getLogger(__name__)

def _build_template_questions() -> dict[str, List[dict]]:
    """Fallback question pool used ONLY when the LLM provider is unavailable
    or unconfigured, keyed by topic (lowercase, spaces->underscores) so the
    lookup below keeps working unchanged. Built from the real GATE CSE
    diagnostic bank instead of hardcoded JEE/NEET physics/chemistry content.
    Each topic typically has 1-2 questions here -- this is a safety-net
    fallback, not the primary content source (that's the LLM + RAG path)."""
    from app.data.diagnostic_bank import DIAGNOSTIC_QUESTIONS

    pool: dict[str, List[dict]] = {}
    all_questions: List[dict] = []
    for q in DIAGNOSTIC_QUESTIONS:
        key = q["topic"].lower().replace(" ", "_").replace("/", "_")
        entry = {
            "question": q["question"],
            "options": q["options"],
            "correct": q["correct"],
            "topic": q["topic"],
            "difficulty": "medium",
            "explanation": f"The correct answer is '{q['options'][q['correct']]}'.",
        }
        pool.setdefault(key, []).append(entry)
        all_questions.append(entry)

    # "general" is the default used whenever a requested topic has no direct
    # match at all -- a mixed pool across subjects rather than one fixed
    # unrelated subject block.
    pool["general"] = all_questions
    return pool


TEMPLATE_QUESTIONS: dict[str, List[dict]] = _build_template_questions()


async def _generate_quiz(topic: str, subject: str, num_questions: int, difficulty: str, student_id: str) -> Quiz:
    try:
        llm_questions = await llm_orchestrator.generate_quiz_questions(
            topic=topic, subject=subject, difficulty=difficulty,
            num_questions=num_questions, student_id=student_id,
        )

        if llm_questions:
            questions = [
                QuizQuestion(
                    id=str(uuid.uuid4()),
                    question=q.get("question", ""),
                    options=q.get("options", []),
                    correct_answer=q.get("correct_answer"),
                    explanation=q.get("explanation"),
                    topic=q.get("topic", topic),
                    difficulty=q.get("difficulty", difficulty),
                )
                for q in llm_questions[:num_questions]
            ]
        else:
            template_key = topic.lower().replace(" ", "_").replace("/", "_")
            pool = TEMPLATE_QUESTIONS.get(template_key, TEMPLATE_QUESTIONS.get("general", []))
            questions = [
                QuizQuestion(
                    id=str(uuid.uuid4()),
                    question=q["question"],
                    options=q["options"],
                    correct_answer=q["correct"],
                    explanation=q.get("explanation"),
                    topic=q.get("topic", topic),
                    difficulty=q.get("difficulty", difficulty),
                )
                for q in pool[:num_questions]
            ]

        quiz_id = str(uuid.uuid4())
        quiz = Quiz(
            id=quiz_id,
            title=f"{topic} Quiz",
            topic_id=topic,
            questions=questions,
            time_limit_minutes=num_questions * 2,
        )

        quiz_record = {
            "id": quiz_id,
            "student_id": student_id,
            "title": quiz.title,
            "topic_id": topic,
            "questions": [q.model_dump() for q in questions],
            "time_limit_minutes": quiz.time_limit_minutes,
            "created_at": datetime.utcnow().isoformat(),
        }
        saved_to_db = False
        if is_supabase_configured() and not use_memory_for_user(student_id):
            try:
                supabase = get_supabase()
                supabase.table("quizzes").insert(quiz_record).execute()
                saved_to_db = True
            except Exception as db_err:
                logger.warning(f"Supabase quizzes insert failed, using memory fallback: {db_err}")
        if not saved_to_db:
            memory_db.quizzes.append(quiz_record)

        return quiz

    except Exception as e:
        logger.exception(f"Failed to generate quiz for topic {topic}")
        raise


async def _submit_quiz(user_id: str, quiz_id: str, answers: List[dict]) -> QuizResult:
    try:
        quiz_data = None
        if is_supabase_configured() and not use_memory_for_user(user_id):
            try:
                supabase = get_supabase()
                result = supabase.table("quizzes").select("*").eq("id", quiz_id).execute()
                if result.data:
                    quiz_data = result.data[0]
            except Exception as db_err:
                logger.warning(f"Supabase quizzes fetch failed, falling back to memory: {db_err}")
        if quiz_data is None:
            for q in memory_db.quizzes:
                if q["id"] == quiz_id:
                    quiz_data = q
                    break

        if not quiz_data:
            raise ValueError(f"Quiz {quiz_id} not found")

        questions = [QuizQuestion(**q) for q in quiz_data["questions"]]
        question_map = {q.id: q for q in questions}

        score = 0
        total = len(questions)
        answer_details: List[AnswerDetail] = []
        topic_scores: dict[str, dict] = {}

        for ans in answers:
            qid = ans.get("question_id")
            user_answer = ans.get("answer")
            question = question_map.get(qid)
            if not question:
                continue

            is_correct = question.correct_answer is not None and user_answer == question.correct_answer
            if is_correct:
                score += 1

            answer_details.append(AnswerDetail(
                question_id=qid,
                user_answer=user_answer,
                correct_answer=question.correct_answer if question.correct_answer is not None else -1,
                is_correct=is_correct,
            ))

            topic = question.topic
            if topic not in topic_scores:
                topic_scores[topic] = {"score": 0, "total": 0}
            topic_scores[topic]["total"] += 1
            if is_correct:
                topic_scores[topic]["score"] += 1

            ml_orchestrator.update_mastery(user_id, topic, is_correct)

        percentage = round((score / total) * 100, 2) if total else 0.0

        topic_breakdown = [
            TopicBreakdown(topic=t, score=v["score"], total=v["total"])
            for t, v in topic_scores.items()
        ]

        result = QuizResult(
            quiz_id=quiz_id,
            score=score,
            total=total,
            percentage=percentage,
            questions=questions,
            answers=answer_details,
            topic_breakdown=topic_breakdown,
        )

        attempt_record = {
            "quiz_id": quiz_id,
            "user_id": user_id,
            "score": score,
            "total": total,
            "percentage": percentage,
            "answers": [a.model_dump() for a in answer_details],
            "submitted_at": datetime.utcnow().isoformat(),
        }
        saved_to_db = False
        if is_supabase_configured() and not use_memory_for_user(user_id):
            try:
                supabase = get_supabase()
                supabase.table("quiz_attempts").insert(attempt_record).execute()
                saved_to_db = True
            except Exception as db_err:
                logger.warning(f"Supabase quiz_attempts insert failed, using memory fallback: {db_err}")
        if not saved_to_db:
            memory_db.attempts.append(attempt_record)

        return result

    except Exception as e:
        logger.exception(f"Failed to submit quiz {quiz_id}")
        raise


async def generate_quiz(user_id: str, data: QuizGenerateRequest) -> Quiz:
    return await _generate_quiz(
        topic=data.topic,
        subject=data.subject,
        num_questions=data.num_questions,
        difficulty=data.difficulty,
        student_id=user_id,
    )


async def get_quiz(user_id: str, quiz_id: str) -> Quiz:
    """Return a quiz previously generated for this student."""
    quiz_data = None
    if is_supabase_configured() and not use_memory_for_user(user_id):
        try:
            result = get_supabase().table("quizzes").select("*").eq("id", quiz_id).eq("student_id", user_id).execute()
            quiz_data = result.data[0] if result.data else None
        except Exception as e:
            logger.warning(f"Supabase quiz fetch failed, using memory: {e}")
    if quiz_data is None:
        quiz_data = next((q for q in memory_db.quizzes if q["id"] == quiz_id and q.get("student_id") == user_id), None)
    if not quiz_data:
        raise ValueError(f"Quiz {quiz_id} not found")
    return Quiz(
        id=quiz_data["id"], title=quiz_data["title"], topic_id=quiz_data["topic_id"],
        questions=[QuizQuestion(**q) for q in quiz_data["questions"]],
        time_limit_minutes=quiz_data["time_limit_minutes"],
    )


async def submit_quiz(user_id: str, quiz_id: str, data: QuizSubmitRequest) -> QuizResult:
    return await _submit_quiz(user_id, quiz_id, data.answers)
