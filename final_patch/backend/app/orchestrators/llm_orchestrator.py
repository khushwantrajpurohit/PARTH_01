from app.llm.graph import build_llm_graph
from app.orchestrators.ml_orchestrator import ml_orchestrator
from app.llm.retrievers import PineconeRetriever, HelixDBRetriever
import json
import logging

logger = logging.getLogger(__name__)


class LLMOrchestrator:
    def __init__(self):
        self.graph = None
        try:
            self.graph = build_llm_graph()
        except Exception as e:
            logger.warning(f"Failed to build LangGraph: {e}")
        self.pinecone = PineconeRetriever()
        self.helixdb = HelixDBRetriever()

    # ---- RAG: retrieval used to actually happen nowhere; now it's called
    # from every generation method below, and exposed directly for the study
    # page's "related real questions" feature. -----------------------------

    def _retrieve_context(self, query: str, top_k: int = 5, filter: dict = None) -> list[dict]:
        """The retrieval half of RAG. Returns [] gracefully if Pinecone isn't
        configured yet -- callers should treat that as 'no extra grounding
        available' and continue, not as an error."""
        results = self.pinecone.search(query, top_k=top_k, filter=filter)
        if not results:
            logger.info(f"No RAG results for query '{query[:60]}...' -- "
                        f"Pinecone may not be populated yet (run scripts/load_dataset.py)")
        return results

    def _format_context_block(self, retrieved: list[dict]) -> str:
        if not retrieved:
            return ""
        lines = [f"- {r.get('text', '')}" for r in retrieved if r.get("text")]
        if not lines:
            return ""
        return (
            "\n\nHere are real GATE CSE questions on this topic, for style, "
            "phrasing, and difficulty reference (do not copy verbatim, use "
            "them only to calibrate tone and difficulty):\n" + "\n".join(lines)
        )

    async def get_related_questions(self, topic: str, top_k: int = 5) -> list[dict]:
        """Used directly by the study page -- 'related real questions for this
        topic', no LLM call needed, just retrieval."""
        return self._retrieve_context(topic, top_k=top_k, filter={"topic": topic})

    # ---- generation methods (each now grounds its prompt in retrieved
    # real questions before calling the LLM) --------------------------------

    async def generate_roadmap_narrative(
        self, student_id: str, db=None
    ) -> str:
        insights = ml_orchestrator.get_student_insights(student_id, db)
        weak_topics = [t["topic"] for t in insights["weak_topics"]]
        mastery_data = insights["mastery_scores"]

        from app.llm.prompts import roadmap_narrative_prompt
        prompt = roadmap_narrative_prompt(
            mastery_data=mastery_data,
            weak_topics=weak_topics,
            syllabus=[],
            days_remaining=30,
        )

        if weak_topics:
            retrieved = self._retrieve_context(weak_topics[0], top_k=3)
            prompt += self._format_context_block(retrieved)

        return await self._run_generation(prompt, "structured")

    async def generate_quiz_questions(
        self, topic: str, subject: str, difficulty: str, num_questions: int, student_id: str, db=None
    ) -> list:
        mastery = ml_orchestrator.get_mastery_scores(student_id, db)
        student_mastery = mastery.get(topic, 0.5)

        # RAG: retrieve real questions on this topic so generated questions
        # actually match GATE CSE's real style/difficulty instead of being
        # generic. Filtered by topic where the vector store metadata supports
        # it; falls back to an unfiltered search if that returns nothing.
        retrieved = self._retrieve_context(topic, top_k=5, filter={"topic": topic})
        if not retrieved:
            retrieved = self._retrieve_context(f"{subject} {topic}", top_k=5)

        from app.llm.prompts import quiz_generation_prompt
        prompt = quiz_generation_prompt(
            topic=topic,
            subject=subject,
            difficulty=difficulty,
            num_questions=num_questions,
            student_mastery=student_mastery,
        )
        prompt += self._format_context_block(retrieved)

        result = await self._run_generation(prompt, "structured")
        try:
            questions = json.loads(result)
            return questions if isinstance(questions, list) else []
        except json.JSONDecodeError:
            logger.warning("LLM did not return valid JSON for quiz questions; "
                           "falling back to the template question bank.")
            return []

    async def explain_weakness(
        self, topic: str, student_id: str, db=None
    ) -> str:
        mastery = ml_orchestrator.get_mastery_scores(student_id, db)
        mastery_score = mastery.get(topic, 0.0)

        features = ml_orchestrator.feature_store.get_student_features(student_id, db)

        retrieved = self._retrieve_context(topic, top_k=3, filter={"topic": topic})

        from app.llm.prompts import weakness_explanation_prompt
        prompt = weakness_explanation_prompt(
            topic=topic,
            mastery_score=mastery_score,
            recent_attempts=[],
        )
        prompt += self._format_context_block(retrieved)

        return await self._run_generation(prompt, "conversational")

    async def chat_with_mentor(
        self,
        student_name: str,
        student_id: str,
        message: str,
        chat_history: list,
        db=None,
    ) -> str:
        insights = ml_orchestrator.get_student_insights(student_id, db)
        weak_topics = [t["topic"] for t in insights["weak_topics"]]

        # Ground the mentor's answer in real content related to what the
        # student is actually asking about, not just general knowledge.
        retrieved = self._retrieve_context(message, top_k=3)

        from app.llm.prompts import mentor_chat_prompt
        prompt = mentor_chat_prompt(
            student_name=student_name,
            weak_topics=weak_topics,
            current_plan={},
            chat_history=chat_history,
            new_message=message,
        )
        prompt += self._format_context_block(retrieved)

        return await self._run_generation(prompt, "conversational")

    async def _run_generation(self, prompt: str, task_type: str) -> str:
        if self.graph:
            try:
                state = {
                    "task_type": task_type,
                    "ml_data": {},
                    "query": prompt,
                    "context": "",
                    "output": "",
                    "valid": False,
                    "student_id": "",
                    "conversation_id": "",
                }
                result = self.graph.invoke(state)
                return result.get("output", "")
            except Exception as e:
                logger.warning(f"LangGraph execution failed: {e}")

        from app.llm.router import ModelRouter
        router = ModelRouter()
        return router.route(task_type, prompt)


llm_orchestrator = LLMOrchestrator()
