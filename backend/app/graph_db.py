from app.config import settings
import logging

logger = logging.getLogger(__name__)


class HelixGraphDB:
    def __init__(self):
        self.available = False
        self._init_client()

    def _init_client(self):
        if not settings.HELIXDB_URL or not settings.HELIXDB_API_KEY:
            logger.info("HelixDB not configured, graph database disabled")
            return
        try:
            import httpx
            self.client = httpx.AsyncClient(
                base_url=settings.HELIXDB_URL,
                headers={"X-API-Key": settings.HELIXDB_API_KEY},
            )
            self.available = True
            logger.info("HelixDB graph database initialized")
        except Exception as e:
            logger.warning(f"Failed to initialize HelixDB: {e}")

    async def get_prerequisites(self, topic_id: str) -> list:
        if not self.available:
            return self._fallback_prerequisites(topic_id)
        try:
            response = await self.client.get(f"/graph/prerequisites/{topic_id}")
            response.raise_for_status()
            return response.json().get("prerequisites", [])
        except Exception as e:
            logger.warning(f"HelixDB prerequisite query failed: {e}")
            return self._fallback_prerequisites(topic_id)

    async def get_student_mastery_graph(self, student_id: str) -> dict:
        if not self.available:
            return {"nodes": [], "edges": []}
        try:
            response = await self.client.get(f"/graph/student/{student_id}/mastery")
            response.raise_for_status()
            return response.json()
        except Exception as e:
            logger.warning(f"HelixDB mastery graph query failed: {e}")
            return {"nodes": [], "edges": []}

    async def find_weak_path(self, student_id: str, target_topic: str) -> list:
        if not self.available:
            return []
        try:
            response = await self.client.get(
                f"/graph/student/{student_id}/path",
                params={"target": target_topic},
            )
            response.raise_for_status()
            return response.json().get("path", [])
        except Exception as e:
            logger.warning(f"HelixDB path query failed: {e}")
            return []

    def _fallback_prerequisites(self, topic_id: str) -> list:
        prerequisites = {
            "kinematics": [],
            "newtons_laws": ["kinematics"],
            "work_energy": ["newtons_laws"],
            "thermodynamics": [],
            "electrostatics": [],
            "current_electricity": ["electrostatics"],
            "magnetism": ["current_electricity"],
            "optics": [],
            "modern_physics": [],
        }
        return prerequisites.get(topic_id, [])


helix_db = HelixGraphDB()
