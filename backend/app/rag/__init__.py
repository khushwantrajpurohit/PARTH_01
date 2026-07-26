"""
Parth RAG (Retrieval-Augmented Generation) module
==================================================
Consolidates all retrieval and generation logic into one coherent package.

Structure
---------
retrievers.py   — UnifiedRetriever: Pinecone → TF-IDF → HelixDB with per-source latency
pipeline.py     — RAGPipeline: retrieve → ML-augment → LLM-generate in one call
schemas.py      — Pydantic request/response models

Public singletons (import from here)
--------------------------------------
    from app.rag import rag_pipeline, unified_retriever
"""

from app.rag.retrievers import UnifiedRetriever
from app.rag.pipeline import RAGPipeline

# Process-wide singletons — initialised once at import time
unified_retriever = UnifiedRetriever()
rag_pipeline = RAGPipeline(retriever=unified_retriever)

__all__ = ["unified_retriever", "rag_pipeline", "UnifiedRetriever", "RAGPipeline"]
