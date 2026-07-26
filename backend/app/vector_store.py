"""
DEPRECATED — use app.llm.retrievers.PineconeRetriever instead.

This module kept for backward compatibility only. The search() method here
previously used a hardcoded all-zero query vector, which returned meaningless
results. It now delegates to the real PineconeRetriever.
"""
import logging
from app.llm.retrievers import PineconeRetriever

logger = logging.getLogger(__name__)


class PineconeVectorStore:
    def __init__(self):
        self._retriever = PineconeRetriever()
        self.index = self._retriever.index
        self.available = self._retriever.available
        if self.available:
            logger.info("PineconeVectorStore initialized (delegating to PineconeRetriever)")

    def search(self, query: str, top_k: int = 5, filter: dict = None) -> list:
        return self._retriever.search(query, top_k=top_k, filter=filter)

    def upsert(self, vectors: list):
        if self._retriever.available and self._retriever.index is not None:
            try:
                self._retriever.index.upsert(vectors=vectors)
            except Exception as e:
                logger.warning(f"Pinecone upsert failed: {e}")


pinecone_store = PineconeVectorStore()
