import logging
import time
from typing import Any, Optional

logger = logging.getLogger(__name__)

MISTRAL_EMBED_DIM = 1024


class PineconeRetriever:
    def __init__(self):
        self.index = self._init_pinecone()
        self.available = self.index is not None

    def _init_pinecone(self):
        try:
            from pinecone import Pinecone, ServerlessSpec
            from app.config import settings

            if not settings.PINECONE_API_KEY:
                logger.warning("PINECONE_API_KEY not set, Pinecone unavailable")
                return None

            pc = Pinecone(api_key=settings.PINECONE_API_KEY)
            dim = self._get_embedding_dimension()

            if settings.PINECONE_INDEX_NAME not in pc.list_indexes().names():
                pc.create_index(
                    name=settings.PINECONE_INDEX_NAME,
                    dimension=dim,
                    metric="cosine",
                    spec=ServerlessSpec(cloud="aws", region="us-east-1"),
                )
                logger.info(f"Created Pinecone index '{settings.PINECONE_INDEX_NAME}' at {dim} dims")
            else:
                desc = pc.describe_index(settings.PINECONE_INDEX_NAME)
                if desc.dimension != dim:
                    logger.warning(
                        f"Pinecone index dimension ({desc.dimension}) does not match "
                        f"embedding dimension ({dim}). Deleting and recreating..."
                    )
                    pc.delete_index(settings.PINECONE_INDEX_NAME)
                    pc.create_index(
                        name=settings.PINECONE_INDEX_NAME,
                        dimension=dim,
                        metric="cosine",
                        spec=ServerlessSpec(cloud="aws", region="us-east-1"),
                    )
                    logger.info(f"Recreated Pinecone index '{settings.PINECONE_INDEX_NAME}' at {dim} dims")

            return pc.Index(settings.PINECONE_INDEX_NAME)
        except ImportError:
            logger.warning("pinecone-client not installed, Pinecone unavailable")
            return None
        except Exception as e:
            logger.error(f"Failed to initialize Pinecone: {e}")
            return None

    def _get_embedding_dimension(self) -> int:
        from app.config import settings
        if settings.MISTRAL_API_KEY and "your-" not in settings.MISTRAL_API_KEY:
            return MISTRAL_EMBED_DIM
        return 1536

    def _get_embedder(self):
        from app.config import settings

        if settings.MISTRAL_API_KEY and "your-" not in settings.MISTRAL_API_KEY:
            try:
                from langchain_mistralai import MistralAIEmbeddings
                logger.info("Using Mistral embeddings (mistral-embed)")
                return MistralAIEmbeddings(
                    api_key=settings.MISTRAL_API_KEY,
                    model="mistral-embed",
                )
            except ImportError:
                logger.warning("langchain_mistralai not installed for embeddings")
            except Exception as e:
                logger.warning(f"Mistral embedding init failed: {e}")

        try:
            from langchain_openai import OpenAIEmbeddings
            logger.info("Using OpenAI embeddings (text-embedding-3-small)")
            return OpenAIEmbeddings(model="text-embedding-3-small")
        except ImportError:
            pass

        try:
            from langchain_ollama import OllamaEmbeddings
            logger.info(f"Using Ollama embeddings (nomic-embed-text) via {settings.OLLAMA_BASE_URL}")
            return OllamaEmbeddings(
                base_url=settings.OLLAMA_BASE_URL,
                model="nomic-embed-text",
            )
        except ImportError:
            logger.warning("langchain-ollama not installed for embeddings")
        except Exception as e:
            logger.warning(f"Ollama embedding init failed: {e}")

        logger.warning("No embedding model available — Pinecone search disabled. TF-IDF fallback active.")
        return None

    def search(
        self,
        query: str,
        top_k: int = 5,
        filter: Optional[dict] = None,
    ) -> list:
        if not self.available or self.index is None:
            logger.warning("Pinecone unavailable, returning empty search results")
            return []

        try:
            embedder = self._get_embedder()
            if embedder is None:
                return []

            for attempt in range(4):
                try:
                    query_embedding = embedder.embed_query(query)
                    break
                except Exception as e:
                    if "429" in str(e) or ("rate" in str(e).lower()):
                        wait = 2 ** attempt
                        logger.warning(f"Rate limited by embedding API, retrying in {wait}s...")
                        time.sleep(wait)
                    else:
                        raise

            kwargs: dict = {
                "vector": query_embedding,
                "top_k": top_k,
                "include_metadata": True,
            }
            if filter:
                kwargs["filter"] = filter

            result = self.index.query(**kwargs)

            return [
                {
                    "id": match["id"],
                    "score": match["score"],
                    "text": match["metadata"].get("text", ""),
                    "source": match["metadata"].get("source", ""),
                    "metadata": match["metadata"],
                }
                for match in result.get("matches", [])
            ]
        except Exception as e:
            logger.error(f"Pinecone search failed: {e}")
            return []

    def index_resource(self, text: str, metadata: dict) -> bool:
        if not self.available or self.index is None:
            logger.warning("Pinecone unavailable, skipping indexing")
            return False

        try:
            embedder = self._get_embedder()
            if embedder is None:
                return False

            embedding = embedder.embed_query(text)

            import uuid
            vector_id = metadata.get("id", str(uuid.uuid4()))

            self.index.upsert(
                vectors=[{
                    "id": vector_id,
                    "values": embedding,
                    "metadata": {"text": text, **metadata},
                }]
            )
            return True
        except Exception as e:
            logger.error(f"Pinecone indexing failed: {e}")
            return False


class HelixDBRetriever:
    def __init__(self):
        self.client = self._init_client()
        self.available = self.client is not None

    def _init_client(self):
        try:
            import httpx
            from app.config import settings

            if not settings.HELIXDB_URL:
                logger.warning("HELIXDB_URL not set, HelixDB unavailable")
                return None

            headers = {"Content-Type": "application/json"}
            if settings.HELIXDB_API_KEY:
                headers["Authorization"] = f"Bearer {settings.HELIXDB_API_KEY}"

            return httpx.Client(
                base_url=settings.HELIXDB_URL,
                headers=headers,
                timeout=30.0,
            )
        except ImportError:
            logger.warning("httpx not installed, HelixDB unavailable")
            return None
        except Exception as e:
            logger.error(f"Failed to initialize HelixDB client: {e}")
            return None

    def get_prerequisites(self, topic_id: str) -> list:
        if not self.available or self.client is None:
            return []
        try:
            response = self.client.get(f"/topics/{topic_id}/prerequisites")
            response.raise_for_status()
            return response.json().get("prerequisites", [])
        except Exception as e:
            logger.error(f"Failed to get prerequisites for {topic_id}: {e}")
            return []

    def get_student_mastery_graph(self, student_id: str) -> dict:
        if not self.available or self.client is None:
            return {"nodes": [], "edges": [], "mastery_scores": {}}
        try:
            response = self.client.get(f"/students/{student_id}/mastery-graph")
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.error(f"Failed to get mastery graph for {student_id}: {e}")
            return {"nodes": [], "edges": [], "mastery_scores": {}}

    def find_weak_path(self, student_id: str, target_topic: str) -> list:
        if not self.available or self.client is None:
            return []
        try:
            response = self.client.get(
                f"/students/{student_id}/weak-path",
                params={"target_topic": target_topic},
            )
            response.raise_for_status()
            return response.json().get("path", [])
        except Exception as e:
            logger.error(f"Failed to find weak path for {student_id} to {target_topic}: {e}")
            return []
