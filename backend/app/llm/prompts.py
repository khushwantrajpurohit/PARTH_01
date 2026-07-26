import json
from typing import Any


def roadmap_narrative_prompt(
    mastery_data: dict,
    weak_topics: list,
    syllabus: list,
    days_remaining: int,
) -> str:
    weak_summary = json.dumps(weak_topics, indent=2) if weak_topics else "None identified"
    syllabus_summary = json.dumps(syllabus, indent=2) if syllabus else "No syllabus provided"
    mastery_summary = json.dumps(mastery_data, indent=2) if mastery_data else "No mastery data"

    return f"""You are an expert academic advisor creating a personalized study roadmap.

MASTERY DATA:
{mastery_summary}

WEAK TOPICS:
{weak_summary}

SYLLABUS:
{syllabus_summary}

DAYS REMAINING: {days_remaining}

Create a detailed, date-wise study roadmap narrative that:
1. Prioritizes weak topics while maintaining progress on strong topics
2. Allocates time proportionally based on mastery gaps
3. Includes specific resources, practice problems, and revision checkpoints
4. Adapts the pace to the days remaining ({days_remaining} days)
5. Provides weekly goals with clear milestones

Format the roadmap as a structured markdown document with clear sections for each day/week.
Keep the tone encouraging and actionable.
"""


def quiz_generation_prompt(
    topic: str,
    subject: str,
    difficulty: str,
    num_questions: int,
    student_mastery: float,
) -> str:
    difficulty_levels = {"easy": 0.3, "medium": 0.6, "hard": 0.9}
    target_difficulty = difficulty_levels.get(difficulty, 0.5)

    return f"""You are an expert quiz generator for {subject}.

TOPIC: {topic}
DIFFICULTY: {difficulty} (target difficulty index: {target_difficulty})
NUMBER OF QUESTIONS: {num_questions}
STUDENT MASTERY LEVEL: {student_mastery:.2f}

Generate exactly {num_questions} quiz questions about "{topic}".
Each question must be in the following strict JSON format — no other output:

{{
  "quiz": [
    {{
      "id": 1,
      "question": "Question text here?",
      "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"],
      "correct_answer": "A",
      "explanation": "Brief explanation of why this is correct"
    }}
  ]
}}

Rules:
- Questions should match {difficulty} difficulty
- Adjust question depth based on student mastery ({student_mastery:.0%})
- All questions must have exactly 4 options labeled A, B, C, D
- correct_answer must be "A", "B", "C", or "D"
- Provide a helpful explanation for each answer
- Return ONLY the JSON, no additional text
"""


def weakness_explanation_prompt(
    topic: str,
    mastery_score: float,
    recent_attempts: list,
) -> str:
    attempts_summary = json.dumps(recent_attempts, indent=2) if recent_attempts else "No recent attempts"

    return f"""You are a supportive tutor helping a student understand a topic they find difficult.

TOPIC: {topic}
CURRENT MASTERY SCORE: {mastery_score:.2f} / 1.0
RECENT ATTEMPTS:
{attempts_summary}

The student is struggling with "{topic}" (mastery: {mastery_score:.0%}).
Based on their recent attempts, provide:

1. A simple, intuitive explanation of the core concept
2. Common misconceptions students have about this topic
3. Step-by-step approach to solve typical problems
4. 2-3 practice questions (with answers) at a slightly easier level to build confidence
5. Specific resources or analogies that make this topic click

Keep the tone encouraging and patient. Avoid jargon overload.
If the student is making specific errors in their attempts, address those directly.
"""


def mentor_chat_prompt(
    student_name: str,
    weak_topics: list,
    current_plan: dict,
    chat_history: list,
    new_message: str,
) -> str:
    history_text = ""
    for msg in chat_history[-10:]:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        history_text += f"{role}: {content}\n"

    plan_summary = json.dumps(current_plan, indent=2) if current_plan else "No active plan"

    return f"""You are an AI study mentor for {student_name}. You have access to their learning data and current study plan.

STUDENT NAME: {student_name}
WEAK TOPICS: {', '.join(weak_topics) if weak_topics else 'None identified'}
CURRENT STUDY PLAN:
{plan_summary}

RECENT CHAT HISTORY (last 10 messages):
{history_text}

STUDENT'S NEW MESSAGE: {new_message}

Guidelines for your response:
- Be encouraging and supportive
- Reference their weak topics and study plan when relevant
- Provide specific, actionable advice
- Keep responses concise (2-4 paragraphs max)
- Ask follow-up questions to keep them engaged
- If they ask about a topic, explain it simply and relate it to their study plan
- If they seem stuck or discouraged, offer encouragement and a small next step

Respond as a friendly, knowledgeable mentor who genuinely cares about their progress.
"""
