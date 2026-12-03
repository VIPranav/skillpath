import logging
from datetime import datetime, timezone
from typing import Any, Optional

from app.core.database import supabase

logger = logging.getLogger(__name__)


class BaseAgent:
    def __init__(self, name: str):
        self.name = name

    async def log(
        self,
        action: str,
        reasoning: Optional[str] = None,
        user_id: Optional[str] = None,
        metadata: Optional[dict[str, Any]] = None,
        details: Optional[dict[str, Any]] = None,
    ) -> None:
        """Write an agent event to agent_logs.

        ``details`` is accepted as an alias for ``metadata`` for compatibility
        with older call sites.
        """
        try:
            if not supabase:
                return
            event_metadata = metadata if metadata is not None else details or {}
            record = {
                "agent_name": self.name,
                "action": action,
                "reasoning": (reasoning or action)[:500],
                "user_id": user_id,
                "metadata": event_metadata,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
            supabase.table("agent_logs").insert(record).execute()
        except Exception as exc:
            logger.warning("Agent %s failed to log: %s", self.name, exc)
