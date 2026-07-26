"""
RAG Retrievers
==============
UnifiedRetriever wraps all three retrieval sources:

  1. Pinecone       — semantic / dense vector search
  2. TF-IDF         — local sparse keyword search (always available, no API key)
  3. HelixDB        — knowledge-graph traversal for prerequisites & mastery paths

Each source is tried in priority order (Pinecone → TF-IDF → HelixDB graph).
Every call records wall-clock latency so callers can report it back to clients.

Usage
-----
    from app.rag.retrievers import UnifiedRetriever
    r = UnifiedRetriever()
    result = r.search("dynamic programming", top_k=5)
    print(result.latency_ms)   # e.g. {"pinecone": 312.4, "tfidf": 0.0, "helix": 0.0}
"""

from __future__ import annotations

import logging
import time
from dataclasses import dataclass, field
from typing import Optional

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Data types
# ---------------------------------------------------------------------------

@dataclass
class RetrievedDoc:
    """A single retrieved chunk from any source."""
    id: str
    text: str
    score: float
    source: str               # "pinecone" | "tfidf" | "helix"
    subject: str = ""
    topic: str = ""
    metadata: dict = field(default_factory=dict)


@dataclass
class RetrievalResult:
    """Full result from UnifiedRetriever.search()."""
    docs: list[RetrievedDoc]
    source_used: str                         # which source actually returned docs
    latency_ms: dict[str, float]             # per-source wall-clock time in ms
    query: str = ""
    top_k: int = 5

    # ---- convenience --------------------------------------------------
    @property
    def total_latency_ms(self) -> float:
        return sum(self.latency_ms.values())

    def as_context_block(self) -> str:
        """Format docs into a prompt-ready context string."""
        if not self.docs:
            return ""
        lines = [f"[{d.source.upper()} | score={d.score:.3f}] {d.text}" for d in self.docs]
        return "\n".join(lines)

    def to_dict(self) -> dict:
        return {
            "docs": [
                {
                    "id": d.id,
                    "text": d.text,
                    "score": d.score,
                    "source": d.source,
                    "subject": d.subject,
                    "topic": d.topic,
                    "metadata": d.metadata,
                }
                for d in self.docs
            ],
            "source_used": self.source_used,
            "latency_ms": self.latency_ms,
            "total_latency_ms": self.total_latency_ms,
            "query": self.query,
            "top_k": self.top_k,
        }


# ---------------------------------------------------------------------------
# UnifiedRetriever
# ---------------------------------------------------------------------------

class UnifiedRetriever:
    """
    Single entry point for all RAG retrieval in Parth.

    Priority order:
      1. Pinecone (dense semantic search, requires PINECONE_API_KEY)
      2. TF-IDF   (local sparse search, always available)
      3. HelixDB  (graph traversal for related topics, requires HELIXDB_URL)

    The first source that returns ≥1 result wins; subsequent sources are
    skipped to minimise latency.  Set `try_all=True` to merge results from
    all sources (useful for `/api/rag/search` debug mode).
    """

    def __init__(self):
        # Lazily import the existing retriever singletons so we don't create
        # duplicate heavy objects — we *reuse* the ones already instantiated
        # by the LLM orchestrator.
        self._pinecone: Optional[object] = None
        self._tfidf: Optional[object] = None
        self._helix: Optional[object] = None
        self._init_sources()

    # ------------------------------------------------------------------
    # Initialisation
    # ------------------------------------------------------------------

    def _init_sources(self):
        try:
            from app.llm.retrievers import PineconeRetriever, HelixDBRetriever
            self._pinecone = PineconeRetriever()
            self._helix = HelixDBRetriever()
            logger.info("RAG: Pinecone and HelixDB retriever initialised")
        except Exception as e:
            logger.warning(f"RAG: could not init Pinecone/HelixDB — {e}")

        try:
            from app.llm.tfidf_retriever import tfidf_retriever
            self._tfidf = tfidf_retriever

            # If TF-IDF index is empty, seed it from the PYQ bank now
            if self._tfidf and not self._tfidf.available:
                self._seed_tfidf()
        except Exception as e:
            logger.warning(f"RAG: could not init TF-IDF — {e}")

    def _seed_tfidf(self):
        """Populate TF-IDF index from the in-memory PYQ bank on first use."""
        try:
            from app.database import memory_db, is_supabase_configured, get_supabase
            questions = []
            if is_supabase_configured():
                supabase = get_supabase()
                res = supabase.table("pyq_questions").select("*").limit(5000).execute()
                if res.data:
                    questions = res.data
            if not questions:
                questions = list(memory_db.pyq_questions)
            if questions:
                self._tfidf.index_questions(questions)
                logger.info(f"RAG: TF-IDF seeded with {len(questions)} PYQ documents")
        except Exception as e:
            logger.warning(f"RAG: TF-IDF seeding failed — {e}")

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def search(
        self,
        query: str,
        top_k: int = 5,
        filter: Optional[dict] = None,
        try_all: bool = False,
    ) -> RetrievalResult:
        """
        Retrieve the top_k most relevant documents for *query*.

        Parameters
        ----------
        query   : natural-language search string
        top_k   : max results to return
        filter  : optional metadata filter dict (passed to Pinecone / TF-IDF)
        try_all : if True, all sources are queried and results are merged &
                  re-ranked by score (useful for diagnostics / debug endpoints)
        """
        latency: dict[str, float] = {"pinecone": 0.0, "tfidf": 0.0, "helix": 0.0}
        all_docs: list[RetrievedDoc] = []
        source_used = "none"

        # ── 1. Pinecone ──────────────────────────────────────────────
        pinecone_docs: list[RetrievedDoc] = []
        if self._pinecone and getattr(self._pinecone, "available", False):
            t0 = time.perf_counter()
            try:
                raw = self._pinecone.search(query, top_k=top_k, filter=filter)
                pinecone_docs = [
                    RetrievedDoc(
                        id=r.get("id", ""),
                        text=r.get("text", ""),
                        score=r.get("score", 0.0),
                        source="pinecone",
                        subject=r.get("metadata", {}).get("subject", ""),
                        topic=r.get("metadata", {}).get("topic", ""),
                        metadata=r.get("metadata", {}),
                    )
                    for r in raw
                ]
            except Exception as e:
                logger.error(f"RAG Pinecone search error: {e}")
            latency["pinecone"] = (time.perf_counter() - t0) * 1000

        if pinecone_docs:
            all_docs.extend(pinecone_docs)
            source_used = "pinecone"
            if not try_all:
                return RetrievalResult(
                    docs=all_docs[:top_k],
                    source_used=source_used,
                    latency_ms=latency,
                    query=query,
                    top_k=top_k,
                )

        # ── 2. TF-IDF ────────────────────────────────────────────────
        tfidf_docs: list[RetrievedDoc] = []
        if self._tfidf and getattr(self._tfidf, "available", False):
            t0 = time.perf_counter()
            try:
                raw = self._tfidf.search(query, top_k=top_k, filter=filter)
                tfidf_docs = [
                    RetrievedDoc(
                        id=r.get("id", ""),
                        text=r.get("text", ""),
                        score=r.get("score", 0.0),
                        source="tfidf",
                        subject=r.get("subject", ""),
                        topic=r.get("topic", ""),
                        metadata=r.get("metadata", {}),
                    )
                    for r in raw
                ]
            except Exception as e:
                logger.error(f"RAG TF-IDF search error: {e}")
            latency["tfidf"] = (time.perf_counter() - t0) * 1000

        if tfidf_docs:
            all_docs.extend(tfidf_docs)
            if source_used == "none":
                source_used = "tfidf"
            if not try_all:
                return RetrievalResult(
                    docs=tfidf_docs[:top_k],
                    source_used=source_used,
                    latency_ms=latency,
                    query=query,
                    top_k=top_k,
                )

        # ── 3. HelixDB graph (topic/prerequisite nodes as text chunks) ──
        helix_docs: list[RetrievedDoc] = []
        if self._helix and getattr(self._helix, "available", False):
            t0 = time.perf_counter()
            try:
                # Use query as a pseudo topic_id to fetch prerequisite nodes
                prereqs = self._helix.get_prerequisites(query)
                for i, p in enumerate(prereqs[:top_k]):
                    label = p if isinstance(p, str) else str(p)
                    helix_docs.append(
                        RetrievedDoc(
                            id=f"helix-{i}",
                            text=f"Prerequisite topic: {label}",
                            score=1.0 / (i + 1),
                            source="helix",
                            topic=label,
                        )
                    )
            except Exception as e:
                logger.error(f"RAG HelixDB search error: {e}")
            latency["helix"] = (time.perf_counter() - t0) * 1000

        if helix_docs:
            all_docs.extend(helix_docs)
            if source_used == "none":
                source_used = "helix"

        # ── merge + re-rank by score ──────────────────────────────────
        all_docs.sort(key=lambda d: d.score, reverse=True)
        return RetrievalResult(
            docs=all_docs[:top_k],
            source_used=source_used,
            latency_ms=latency,
            query=query,
            top_k=top_k,
        )

    # ------------------------------------------------------------------
    # Graph-specific helpers (expose HelixDB API directly)
    # ------------------------------------------------------------------

    def get_prerequisites(self, topic_id: str) -> list[str]:
        if self._helix and getattr(self._helix, "available", False):
            try:
                return self._helix.get_prerequisites(topic_id)
            except Exception:
                pass
        return []

    def get_mastery_graph(self, student_id: str) -> dict:
        if self._helix and getattr(self._helix, "available", False):
            try:
                return self._helix.get_student_mastery_graph(student_id)
            except Exception:
                pass
        return {"nodes": [], "edges": [], "mastery_scores": {}}

    # ------------------------------------------------------------------
    # Status / health
    # ------------------------------------------------------------------

    @property
    def status(self) -> dict:
        return {
            "pinecone": getattr(self._pinecone, "available", False),
            "tfidf": getattr(self._tfidf, "available", False),
            "tfidf_doc_count": getattr(self._tfidf, "document_count", 0),
            "helix": getattr(self._helix, "available", False),
        }
