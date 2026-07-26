from app.orchestrators.ml_orchestrator import ml_orchestrator
from app.orchestrators.llm_orchestrator import llm_orchestrator
import logging

logger = logging.getLogger(__name__)


class BrainHandoff:
    def __init__(self):
        self.ml = ml_orchestrator
        self.llm = llm_orchestrator

    async def process_study_session(
        self, student_id: str, topic_id: str, answers: list, db=None
    ) -> dict:
        ml_results = []
        for ans in answers:
            mastery = self.ml.update_mastery(topic_id, ans.get("correct", False))
            ml_results.append({
                "question_id": ans.get("question_id"),
                "new_mastery": mastery,
            })

        insights = self.ml.get_student_insights(student_id, db)

        explanation = None
        if insights["weak_topics"]:
            weakest = insights["weak_topics"][0]["topic"]
            try:
                explanation = await self.llm.explain_weakness(weakest, student_id, db)
            except Exception as e:
                logger.warning(f"LLM explanation failed: {e}")
                explanation = f"Focus on improving {weakest}. Review the fundamentals and practice regularly."

        study_plan = None
        if insights["recommended_topic"]:
            try:
                study_plan = await self.llm.generate_roadmap_narrative(student_id, db)
            except Exception as e:
                logger.warning(f"LLM roadmap failed: {e}")
                study_plan = "Continue with your current study plan. Focus on weak areas."

        return {
            "mastery_updates": ml_results,
            "insights": insights,
            "explanation": explanation,
            "study_plan": study_plan,
        }

    async def full_student_assessment(self, student_id: str, db=None) -> dict:
        insights = self.ml.get_student_insights(student_id, db)

        weak_summary = "No significant weak areas detected."
        if insights["weak_topics"]:
            weak_summary = "Weak areas: " + ", ".join(
                [f"{t['topic']} ({t['mastery']:.0%})" for t in insights["weak_topics"][:3]]
            )

        return {
            "mastery": insights["mastery_scores"],
            "weak_topics": insights["weak_topics"],
            "strong_topics": insights["strong_topics"],
            "dropout_risk": insights["dropout_risk"],
            "recommended_topic": insights["recommended_topic"],
            "summary": weak_summary,
        }


brain_handoff = BrainHandoff()
