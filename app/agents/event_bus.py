import asyncio
import logging
from typing import Callable, Awaitable, Any

logger = logging.getLogger(__name__)


class EventBus:
    def __init__(self):
        self._handlers: dict[str, list[Callable]] = {}
        self._lock = asyncio.Lock()

    def on(self, event_type: str, handler: Callable[[dict], Awaitable[None]]):
        if event_type not in self._handlers:
            self._handlers[event_type] = []
        self._handlers[event_type].append(handler)

    async def emit(self, event_type: str, data: dict = None):
        handlers = self._handlers.get(event_type, [])
        if not handlers:
            return
        for handler in handlers:
            try:
                if asyncio.iscoroutinefunction(handler):
                    await handler(data or {})
                else:
                    handler(data or {})
            except Exception as e:
                logger.error(f"Event handler error for {event_type}: {e}")

    def remove_handler(self, event_type: str, handler: Callable):
        if event_type in self._handlers:
            self._handlers[event_type] = [h for h in self._handlers[event_type] if h != handler]

    def get_handlers(self, event_type: str) -> list:
        return list(self._handlers.get(event_type, []))


event_bus = EventBus()
