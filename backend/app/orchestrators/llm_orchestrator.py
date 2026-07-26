from app.llm.graph import build_llm_graph
from app.orchestrators.ml_orchestrator import ml_orchestrator
from app.llm.retrievers import PineconeRetriever, HelixDBRetriever
from app.llm.tfidf_retriever import TfidfRetriever
from app.database import memory_db, is_supabase_configured, get_supabase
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
        self.tfidf = TfidfRetriever()
        self._build_tfidf_index()

    def _build_tfidf_index(self):
        try:
            from pathlib import Path
            import joblib
            cache_path = Path(__file__).resolve().parent.parent / "scripts" / ".tfidf_cache" / "retriever.joblib"
            if cache_path.exists():
                try:
                    cached = joblib.load(cache_path)
                    self.tfidf._vectorizer = cached._vectorizer
                    self.tfidf._matrix = cached._matrix
                    self.tfidf._documents = cached._documents
                    self.tfidf.available = cached.available
                    logger.info(f"Loaded TF-IDF index from cache ({self.tfidf.document_count} docs)")
                    return
                except Exception as e:
                    logger.warning(f"Failed to load cached TF-IDF index: {e}")

            questions = []
            if is_supabase_configured():
                supabase = get_supabase()
                page_size = 1000
                for offset in range(0, 10000, page_size):
                    result = supabase.table("pyq_questions").select("*").range(offset, offset + page_size - 1).execute()
                    if result.data:
                        questions.extend(result.data)
                    if not result.data or len(result.data) < page_size:
                        break
            if not questions:
                questions = list(memory_db.pyq_questions)
            if questions:
                self.tfidf.index_questions(questions)
                logger.info(f"TF-IDF retriever indexed {len(questions)} questions")
            else:
                logger.warning("No questions available to build TF-IDF index")
        except Exception as e:
            logger.warning(f"Failed to build TF-IDF index: {e}")

    # ---- RAG: Pinecone first, TF-IDF fallback ----

    def _retrieve_context(self, query: str, top_k: int = 5, filter: dict = None) -> list[dict]:
        results = self.pinecone.search(query, top_k=top_k, filter=filter)
        if results:
            return results

        logger.info(f"Pinecone returned no results for '{query[:60]}...' — trying TF-IDF fallback")
        results = self.tfidf.search(query, top_k=top_k, filter=filter)
        if results:
            return results

        logger.info(f"No RAG results for query '{query[:60]}...'")
        return []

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
        results = self.pinecone.search(topic, top_k=top_k, filter={"topic": topic})
        if results:
            return results
        return self.tfidf.search(topic, top_k=top_k, filter={"topic": topic})

    # ---- generation methods (each now RAG-grounded) ----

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
