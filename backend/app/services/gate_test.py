import json
import logging
import random
import uuid
from collections import defaultdict
from typing import List, Optional

from app.database import is_supabase_configured, get_supabase, memory_db

logger = logging.getLogger(__name__)


def _fetch_all_questions() -> List[dict]:
    questions = []
    if is_supabase_configured():
        supabase = get_supabase()
        if supabase:
            try:
                page_size = 1000
                for offset in range(0, 10000, page_size):
                    result = supabase.table("pyq_questions").select("*").range(offset, offset + page_size - 1).execute()
                    if result.data:
                        questions.extend(result.data)
                    if not result.data or len(result.data) < page_size:
                        break
                if questions:
                    return questions
            except Exception as e:
                logger.warning(f"Failed to fetch from Supabase: {e}")
    return list(memory_db.pyq_questions)


def _generate_options(question: dict) -> List[str]:
    text = question.get("question_text", "")
    options = question.get("options", [])
    if options and isinstance(options, list):
        return options
    return [
        "Option A",
        "Option B",
        "Option C",
        "Option D",
    ]


def _get_correct_index(question: dict) -> int:
    correct = question.get("correct_answer", question.get("correct", 0))
    if isinstance(correct, int):
        return correct
    if isinstance(correct, str):
        try:
            return int(correct)
        except ValueError:
            pass
    return 0


def generate_test(
    num_questions: int = 25,
    easy_percent: int = 30,
    medium_percent: int = 40,
    hard_percent: int = 30,
    subjects: Optional[List[str]] = None,
) -> dict:
    all_questions = _fetch_all_questions()
    if not all_questions:
        return {"test_id": "", "questions": [], "total_questions": 0, "difficulty_breakdown": {}}

    random.shuffle(all_questions)

    if subjects:
        all_questions = [q for q in all_questions if q.get("subject") in subjects]

    if not all_questions:
        return {"test_id": "", "questions": [], "total_questions": 0, "difficulty_breakdown": {}}

    total = easy_percent + medium_percent + hard_percent
    if total == 0:
        total = 100
    easy_target = max(1, round(num_questions * easy_percent / total))
    medium_target = max(1, round(num_questions * medium_percent / total))
    hard_target = num_questions - easy_target - medium_target
    if hard_target < 0:
        hard_target = 0

    difficulty_map = {"easy": easy_target, "medium": medium_target, "hard": hard_target}

    by_difficulty: dict = defaultdict(list)
    for q in all_questions:
        d = q.get("difficulty", "medium")
        by_difficulty[d].append(q)

    selected = []
    for diff, count in difficulty_map.items():
        pool = by_difficulty.get(diff, [])
        random.shuffle(pool)
        selected.extend(pool[:count])

    random.shuffle(selected)

    test_id = str(uuid.uuid4())

    questions_out = []
    for q in selected:
        options = _generate_options(q)
        questions_out.append({
            "id": q.get("id", str(uuid.uuid4())),
            "question_text": q.get("question_text", ""),
            "options": options,
            "topic": q.get("topic", "General"),
            "subject": q.get("subject", "General"),
            "difficulty": q.get("difficulty", "medium"),
        })

    memory_db.quizzes.append({
        "id": test_id,
        "student_id": "",
        "question_ids": [q["id"] for q in selected],
    })

    breakdown = {d: len([q for q in selected if q.get("difficulty") == d]) for d in ["easy", "medium", "hard"]}

    return {
        "test_id": test_id,
        "questions": questions_out,
        "total_questions": len(questions_out),
        "difficulty_breakdown": breakdown,
    }


def _get_question_by_id(qid: str) -> Optional[dict]:
    all_q = _fetch_all_questions()
    for q in all_q:
        if q.get("id") == qid:
            return q
    return None


def submit_test(test_id: str, answers: List[dict]) -> dict:
    stored = None
    for q in memory_db.quizzes:
        if q["id"] == test_id:
            stored = q
            break

    answer_map = {a["question_id"]: a["selected_option"] for a in answers}

    all_questions = _fetch_all_questions()
    q_map = {q.get("id"): q for q in all_questions}

    results = []
    correct_count = 0
    subject_counts = defaultdict(lambda: {"correct": 0, "total": 0})
    difficulty_counts = defaultdict(lambda: {"correct": 0, "total": 0})

    for qid in (stored["question_ids"] if stored else []):
        q_data = q_map.get(qid)
        if not q_data:
            continue
        correct_option = _get_correct_index(q_data)
        selected = answer_map.get(qid, -1)
        is_correct = selected == correct_option
        if is_correct:
            correct_count += 1
        subject = q_data.get("subject", "General")
        difficulty = q_data.get("difficulty", "medium")
        subject_counts[subject]["total"] += 1
        subject_counts[subject]["correct"] += 1 if is_correct else 0
        difficulty_counts[difficulty]["total"] += 1
        difficulty_counts[difficulty]["correct"] += 1 if is_correct else 0

        results.append({
            "question_id": qid,
            "question_text": q_data.get("question_text", ""),
            "options": _generate_options(q_data),
            "correct_option": correct_option,
            "selected_option": selected,
            "is_correct": is_correct,
            "topic": q_data.get("topic", "General"),
            "subject": subject,
            "difficulty": difficulty,
            "explanation": q_data.get("explanation", ""),
        })

    total = len(results)
    unanswered = len([r for r in results if r["selected_option"] == -1])
    incorrect = total - correct_count - unanswered
    percentage = round((correct_count / total * 100) if total > 0 else 0, 1)

    subject_breakdown = {
        s: {"correct": v["correct"], "total": v["total"], "percentage": round(v["correct"] / v["total"] * 100, 1) if v["total"] > 0 else 0}
        for s, v in subject_counts.items()
    }
    difficulty_breakdown = {
        d: {"correct": v["correct"], "total": v["total"], "percentage": round(v["correct"] / v["total"] * 100, 1) if v["total"] > 0 else 0}
        for d, v in difficulty_counts.items()
    }

    return {
        "test_id": test_id,
        "score": correct_count,
        "total": total,
        "percentage": percentage,
        "correct_count": correct_count,
        "incorrect_count": incorrect,
        "unanswered_count": unanswered,
        "subject_breakdown": subject_breakdown,
        "difficulty_breakdown": difficulty_breakdown,
        "questions": results,
    }
