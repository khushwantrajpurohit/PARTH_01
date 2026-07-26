"""
RAG Pipeline
============
RAGPipeline.ask() is the single method that does everything:

    query  →  UnifiedRetriever  →  ML context (mastery, weak topics)
           →  prompt assembly   →  LLM (Mistral → Grok fallback)
           →  RAGResponse

It also exposes a raw retrieve() shortcut for pure search without generation.

Both retrieval latency and LLM generation latency are recorded and returned
in every RAGResponse so the frontend can show a real-time latency breakdown.
"""

from __future__ import annotations

import logging
import time
from typing import Optional

from app.rag.retrievers import UnifiedRetriever, RetrievalResult
from app.rag.schemas import RAGResponse, LatencyBreakdown

logger = logging.getLogger(__name__)


class RAGPipeline:
    """
    Orchestrates the full RAG flow:

      retrieve  → augment (inject ML context) → generate (LLM) → respond

    Parameters
    ----------
    retriever : UnifiedRetriever instance (injected, not created here)
    """

    def __init__(self, retriever: UnifiedRetriever):
        self.retriever = retriever

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    async def ask(
        self,
        query: str,
        student_id: Optional[str] = None,
        top_k: int = 5,
        filter: Optional[dict] = None,
        include_ml_context: bool = True,
    ) -> RAGResponse:
        """
        Full RAG pipeline:
          1. Retrieve relevant docs
          2. Fetch ML context (mastery scores, weak topics) — if student_id given
          3. Assemble an augmented prompt
          4. Generate an LLM response
          5. Return RAGResponse with latency breakdown

        Works without a student_id (skips ML augmentation).
        Works without API keys (TF-IDF fallback + no LLM → returns context only).
        """
        pipeline_start = time.perf_counter()

        # ── Step 1: Retrieve ──────────────────────────────────────────
        retrieval_result: RetrievalResult = self.retriever.search(
            query=query,
            top_k=top_k,
            filter=filter,
        )

        # ── Step 2: ML augmentation ───────────────────────────────────
        ml_context_str = ""
        ml_latency_ms = 0.0
        if include_ml_context and student_id:
            t0 = time.perf_counter()
            ml_context_str = self._build_ml_context(student_id)
            ml_latency_ms = (time.perf_counter() - t0) * 1000

        # ── Step 3: Assemble prompt ───────────────────────────────────
        prompt = self._build_prompt(query, retrieval_result, ml_context_str)

        # ── Step 4: LLM generation ────────────────────────────────────
        answer = ""
        llm_latency_ms = 0.0
        t0 = time.perf_counter()
        try:
            answer = await self._generate(prompt)
        except Exception as e:
            logger.error(f"RAGPipeline LLM generation failed: {e}")
            answer = "(LLM unavailable — retrieval context shown above.)"
        llm_latency_ms = (time.perf_counter() - t0) * 1000

        total_ms = (time.perf_counter() - pipeline_start) * 1000

        return RAGResponse(
            query=query,
            answer=answer,
            docs=retrieval_result.to_dict()["docs"],
            source_used=retrieval_result.source_used,
            latency=LatencyBreakdown(
                retrieval_ms=retrieval_result.total_latency_ms,
                pinecone_ms=retrieval_result.latency_ms.get("pinecone", 0.0),
                tfidf_ms=retrieval_result.latency_ms.get("tfidf", 0.0),
                helix_ms=retrieval_result.latency_ms.get("helix", 0.0),
                ml_context_ms=ml_latency_ms,
                llm_ms=llm_latency_ms,
                total_ms=total_ms,
            ),
        )

    def retrieve(
        self,
        query: str,
        top_k: int = 5,
        filter: Optional[dict] = None,
        try_all: bool = False,
    ) -> RetrievalResult:
        """Pure retrieval — no LLM generation. Fast path for search endpoints."""
        return self.retriever.search(query, top_k=top_k, filter=filter, try_all=try_all)

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _build_ml_context(self, student_id: str) -> str:
        """Pull mastery scores and weak topics from the ML orchestrator."""
        try:
            from app.orchestrators.ml_orchestrator import ml_orchestrator
            insights = ml_orchestrator.get_student_insights(student_id)
            if not insights or not isinstance(insights, dict):
                return ""
            weak_topics = [t["topic"] for t in insights.get("weak_topics", []) or []]
            mastery = insights.get("mastery_scores") or {}

            parts = []
            if mastery:
                top_scores = sorted(mastery.items(), key=lambda x: x[1])
                parts.append("Student mastery: " + ", ".join(
                    f"{t}={s:.0%}" for t, s in top_scores[:6]
                ))
            if weak_topics:
                parts.append("Weak topics: " + ", ".join(weak_topics[:4]))
            return "\n".join(parts)
        except Exception as e:
            logger.warning(f"ML context fetch failed: {e}")
            return ""

    def _build_prompt(
        self,
        query: str,
        result: RetrievalResult,
        ml_context: str,
    ) -> str:
        """
        Assembles the final prompt from:
          - ML student context  (if available)
          - Retrieved chunks    (from RAG)
          - The user's query
        """
        sections: list[str] = []

        if ml_context:
            sections.append(f"[STUDENT CONTEXT]\n{ml_context}")

        if result.docs:
            ctx_lines = []
            for d in result.docs:
                # d is a RetrievedDoc dataclass — use attribute access
                src = getattr(d, 'source', '') if not isinstance(d, dict) else d.get('source', '')
                score = getattr(d, 'score', 0.0) if not isinstance(d, dict) else d.get('score', 0.0)
                text = getattr(d, 'text', '') if not isinstance(d, dict) else d.get('text', '')
                tag = f"{str(src).upper()} | score={score:.3f}"
                ctx_lines.append(f"• [{tag}] {text}")
            sections.append("[RETRIEVED CONTEXT]\n" + "\n".join(ctx_lines))

        sections.append(f"[QUESTION]\n{query}")
        sections.append(
            "[INSTRUCTIONS]\n"
            "Answer the question using the retrieved context and student data above. "
            "Be concise, accurate, and educational. "
            "If the context doesn't directly answer the question, say so clearly."
        )

        return "\n\n".join(sections)

    async def _generate(self, prompt: str) -> str:
        """Call the LLM via the existing ModelRouter (Mistral → Grok fallback)."""
        from app.llm.router import ModelRouter
        router = ModelRouter()

        # Try async-aware generation first; fall back to sync route()
        try:
            # ModelRouter.route() is synchronous — run in thread pool if needed
            import asyncio
            loop = asyncio.get_event_loop()
            result = await loop.run_in_executor(
                None, lambda: router.route("conversational", prompt)
            )
            return result
        except Exception as e:
            logger.warning(f"Async LLM call failed: {e}")
            # Last-resort synchronous fallback
            return router.route("conversational", prompt)
