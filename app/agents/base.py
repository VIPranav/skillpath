import logging
from datetime import datetime
from app.core.database import supabase


logger = logging.getLogger(__name__)


class BaseAgent:
    def __init__(self, name: str):
        self.name = name

    async def log(self, action: str, reasoning: str, user_id: str = None, metadata: dict = None):
        try:
            record = {
                "agent_name": self.name,
                "action": action,
                "reasoning": reasoning[:500],
                "user_id": user_id,
                "metadata": metadata or {},
                "created_at": datetime.utcnow().isoformat() + "Z",
            }
            supabase.table("agent_logs").insert(record).execute()
        except Exception as e:
            logger.warning(f"Agent {self.name} failed to log: {e}")
