import logging
from typing import List, Optional

logger = logging.getLogger(__name__)


class TfidfRetriever:
    """Local TF-IDF based retriever — no API key needed, works immediately.
    Builds an in-memory TF-IDF index over all loaded PYQ questions so the
    app always has at least some form of RAG available, even when no vector
    database or embedding API key is configured.
    """

    def __init__(self):
        self._vectorizer = None
        self._matrix = None
        self._documents: List[dict] = []
        self.available = False

    def index_questions(self, questions: List[dict]):
        if not questions:
            self.available = False
            return
        try:
            from sklearn.feature_extraction.text import TfidfVectorizer
            texts = [q.get("question_text", q.get("text", "")) for q in questions]
            if not any(texts):
                self.available = False
                return
            self._vectorizer = TfidfVectorizer(stop_words="english", max_features=10000)
            self._matrix = self._vectorizer.fit_transform(texts)
            self._documents = list(questions)
            self.available = True
            logger.info(f"TF-IDF index built: {len(questions)} documents, "
                        f"{self._matrix.shape[1]} features")
        except ImportError:
            logger.warning("scikit-learn not installed — TF-IDF retriever unavailable")
            self.available = False
        except Exception as e:
            logger.error(f"Failed to build TF-IDF index: {e}")
            self.available = False

    def search(self, query: str, top_k: int = 5, filter: Optional[dict] = None) -> List[dict]:
        if not self.available or self._vectorizer is None or self._matrix is None:
            return []

        try:
            query_vec = self._vectorizer.transform([query])
            from sklearn.metrics.pairwise import cosine_similarity
            scores = cosine_similarity(query_vec, self._matrix).flatten()
            top_indices = scores.argsort()[::-1]

            def doc_to_result(idx: int) -> dict:
                doc = self._documents[idx]
                return {
                    "id": doc.get("id", str(idx)),
                    "score": float(scores[idx]),
                    "text": doc.get("question_text", doc.get("text", "")),
                    "subject": doc.get("subject", ""),
                    "topic": doc.get("topic", ""),
                    "metadata": doc,
                }

            results = []
            seen_ids = set()
            seen_texts = set()
            for idx in top_indices:
                if scores[idx] <= 0 and not filter:
                    break
                if len(results) >= top_k:
                    break
                doc = self._documents[idx]
                if filter:
                    match = True
                    for key, val in filter.items():
                        if doc.get(key) != val:
                            match = False
                            break
                    if not match:
                        continue
                r = doc_to_result(idx)
                text_key = r.get("text", "")
                if r["id"] in seen_ids or text_key in seen_texts:
                    continue
                seen_ids.add(r["id"])
                seen_texts.add(text_key)
                results.append(r)

            if filter and len(results) < top_k:
                for idx in range(len(self._documents)):
                    if len(results) >= top_k:
                        break
                    doc = self._documents[idx]
                    match = True
                    for key, val in filter.items():
                        if doc.get(key) != val:
                            match = False
                            break
                    if not match:
                        continue
                    r = doc_to_result(idx)
                    text_key = r.get("text", "")
                    if r["id"] in seen_ids or text_key in seen_texts:
                        continue
                    seen_ids.add(r["id"])
                    seen_texts.add(text_key)
                    results.append(r)

            return results[:top_k]
        except Exception as e:
            logger.error(f"TF-IDF search failed: {e}")
            return []

    @property
    def document_count(self) -> int:
        return len(self._documents)


tfidf_retriever = TfidfRetriever()
