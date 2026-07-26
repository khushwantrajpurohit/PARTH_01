"""
RAG API Router
==============
Endpoints
---------
GET  /api/rag/status          — health check for all retrieval sources
POST /api/rag/search          — pure retrieval (no LLM), returns ranked docs + latency
POST /api/rag/ask             — full RAG pipeline: retrieve → augment → generate
"""

from fastapi import APIRouter, Depends, HTTPException
from app.dependencies import get_current_user
from app.rag import rag_pipeline, unified_retriever
from app.rag.schemas import (
    RAGSearchRequest,
    RAGSearchResponse,
    RAGAskRequest,
    RAGResponse,
    RAGStatusResponse,
    RAGSourceStatus,
    RetrievedDocSchema,
    LatencyBreakdown,
)

router = APIRouter(prefix="/rag", tags=["RAG"])


# ---------------------------------------------------------------------------
# GET /api/rag/status
# ---------------------------------------------------------------------------

@router.get("/status", response_model=RAGStatusResponse, summary="RAG system health")
async def rag_status():
    """
    Returns availability of each retrieval source.
    Does **not** require authentication — useful for the frontend latency widget.
    """
    status = unified_retriever.status
    sources = {
        "pinecone": RAGSourceStatus(available=status["pinecone"]),
        "tfidf": RAGSourceStatus(
            available=status["tfidf"],
            doc_count=status.get("tfidf_doc_count", 0),
        ),
        "helix": RAGSourceStatus(available=status["helix"]),
    }
    healthy = any(s.available for s in sources.values())
    active = [k for k, v in sources.items() if v.available]
    return RAGStatusResponse(
        sources=sources,
        overall_healthy=healthy,
        message=f"Active sources: {', '.join(active)}" if active else "No retrieval sources available",
    )


# ---------------------------------------------------------------------------
# POST /api/rag/search
# ---------------------------------------------------------------------------

@router.post("/search", response_model=RAGSearchResponse, summary="Pure RAG retrieval")
async def rag_search(
    body: RAGSearchRequest,
    current_user=Depends(get_current_user),
):
    """
    Performs retrieval only (no LLM generation).
    Returns the top-k most relevant documents from whatever source is available,
    plus a per-source latency breakdown.

    - **try_all=true** queries ALL sources and merges + re-ranks by score.
      Useful for comparing Pinecone vs TF-IDF results side-by-side.
    """
    result = rag_pipeline.retrieve(
        query=body.query,
        top_k=body.top_k,
        filter=body.filter,
        try_all=body.try_all,
    )

    docs = [
        RetrievedDocSchema(
            id=d.id,
            text=d.text,
            score=d.score,
            source=d.source,
            subject=d.subject,
            topic=d.topic,
            metadata=d.metadata,
        )
        for d in result.docs
    ]

    return RAGSearchResponse(
        query=body.query,
        docs=docs,
        source_used=result.source_used,
        latency=LatencyBreakdown(
            pinecone_ms=result.latency_ms.get("pinecone", 0.0),
            tfidf_ms=result.latency_ms.get("tfidf", 0.0),
            helix_ms=result.latency_ms.get("helix", 0.0),
            retrieval_ms=result.total_latency_ms,
            ml_context_ms=0.0,
            llm_ms=0.0,
            total_ms=result.total_latency_ms,
        ),
        total_docs=len(docs),
    )


# ---------------------------------------------------------------------------
# POST /api/rag/ask
# ---------------------------------------------------------------------------

@router.post("/ask", response_model=RAGResponse, summary="Full RAG pipeline")
async def rag_ask(
    body: RAGAskRequest,
    current_user=Depends(get_current_user),
):
    """
    Full RAG pipeline:
    1. Retrieve relevant docs (Pinecone → TF-IDF → HelixDB fallback)
    2. Fetch the student's ML context (mastery scores, weak topics)
    3. Assemble an augmented prompt
    4. Generate an answer via LLM (Mistral → Grok fallback)

    Returns the answer, the retrieved docs used as context, and a full
    latency breakdown for each stage.
    """
    student_id = getattr(current_user, "id", None) or getattr(current_user, "user_id", None)

    response = await rag_pipeline.ask(
        query=body.query,
        student_id=str(student_id) if student_id else None,
        top_k=body.top_k,
        filter=body.filter,
        include_ml_context=body.include_ml_context,
    )

    return response
