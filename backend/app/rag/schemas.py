"""
RAG Schemas
===========
Pydantic models for all /api/rag/* request and response payloads.
"""

from __future__ import annotations

from typing import Any, Optional
from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Shared
# ---------------------------------------------------------------------------

class LatencyBreakdown(BaseModel):
    """Wall-clock milliseconds for each stage of the RAG pipeline."""
    pinecone_ms: float = Field(0.0, description="Time spent querying Pinecone")
    tfidf_ms: float    = Field(0.0, description="Time spent querying TF-IDF index")
    helix_ms: float    = Field(0.0, description="Time spent querying HelixDB graph")
    retrieval_ms: float = Field(0.0, description="Total retrieval time (sum of above)")
    ml_context_ms: float = Field(0.0, description="Time to fetch ML mastery context")
    llm_ms: float      = Field(0.0, description="Time for LLM to generate answer")
    total_ms: float    = Field(0.0, description="Total end-to-end pipeline time")


class RetrievedDocSchema(BaseModel):
    id: str
    text: str
    score: float
    source: str          # "pinecone" | "tfidf" | "helix"
    subject: str = ""
    topic: str = ""
    metadata: dict[str, Any] = Field(default_factory=dict)


# ---------------------------------------------------------------------------
# /api/rag/search  (pure retrieval, no generation)
# ---------------------------------------------------------------------------

class RAGSearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=500, description="Search query")
    top_k: int = Field(5, ge=1, le=20, description="Number of results to return")
    filter: Optional[dict[str, Any]] = Field(
        None, description="Metadata filter (e.g. {\"subject\": \"Mathematics\"})"
    )
    try_all: bool = Field(
        False,
        description="If true, query all sources and merge results (debug mode)"
    )


class RAGSearchResponse(BaseModel):
    query: str
    docs: list[RetrievedDocSchema]
    source_used: str
    latency: LatencyBreakdown
    total_docs: int


# ---------------------------------------------------------------------------
# /api/rag/ask  (full RAG pipeline: retrieve + generate)
# ---------------------------------------------------------------------------

class RAGAskRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=1000, description="Question to answer")
    top_k: int = Field(5, ge=1, le=20, description="Retrieval top_k")
    filter: Optional[dict[str, Any]] = None
    include_ml_context: bool = Field(
        True, description="Whether to include ML mastery context in the prompt"
    )


class RAGResponse(BaseModel):
    query: str
    answer: str
    docs: list[RetrievedDocSchema]
    source_used: str
    latency: LatencyBreakdown


# ---------------------------------------------------------------------------
# /api/rag/status  (health / diagnostics)
# ---------------------------------------------------------------------------

class RAGSourceStatus(BaseModel):
    available: bool
    doc_count: Optional[int] = None   # TF-IDF only


class RAGStatusResponse(BaseModel):
    sources: dict[str, RAGSourceStatus]
    overall_healthy: bool
    message: str
