import asyncio
import time
from typing import Optional
from app.core.config import settings


class RateLimitError(Exception):
    pass


class TokenBucketRateLimiter:
    def __init__(self, rate: int = None, capacity: int = None):
        self._rate = rate or settings.LLM_RPM_LIMIT
        self._capacity = capacity or settings.LLM_RPM_LIMIT
        self._tokens = float(self._capacity)
        self._last_refill = time.monotonic()
        self._lock = asyncio.Lock()
        self._max_wait_seconds = 30.0

    async def acquire(self, tokens: int = 1) -> float:
        async with self._lock:
            now = time.monotonic()
            elapsed = now - self._last_refill
            self._tokens = min(self._capacity, self._tokens + elapsed * (self._rate / 60.0))
            self._last_refill = now

            if self._tokens >= tokens:
                self._tokens -= tokens
                return 0.0

            wait_time = (tokens - self._tokens) / (self._rate / 60.0)
            if wait_time > self._max_wait_seconds:
                raise RateLimitError(f"Rate limit exceeded. Would need to wait {wait_time:.1f}s")

        await asyncio.sleep(wait_time)

        async with self._lock:
            if self._tokens >= tokens:
                self._tokens -= tokens
                return wait_time
            raise RateLimitError("Rate limit exceeded after waiting")

    @property
    def available_tokens(self) -> float:
        now = time.monotonic()
        elapsed = now - self._last_refill
        return min(self._capacity, self._tokens + elapsed * (self._rate / 60.0))


class PerUserRateLimiter:
    def __init__(self):
        self._limits = {
            "mentor_messages": {"max": 20, "window": 86400},
            "roadmaps": {"max": 1, "window": 600},
            "assessments": {"max": 100, "window": 86400},
        }
        self._usage: dict[str, dict[str, list[float]]] = {}
        self._lock = asyncio.Lock()

    async def check_limit(self, user_id: str, feature: str) -> tuple[bool, int]:
        if feature not in self._limits:
            return True, 0
        config = self._limits[feature]
        async with self._lock:
            if user_id not in self._usage:
                self._usage[user_id] = {}
            if feature not in self._usage[user_id]:
                self._usage[user_id][feature] = []
            now = time.time()
            window_start = now - config["window"]
            self._usage[user_id][feature] = [
                t for t in self._usage[user_id][feature] if t > window_start
            ]
            count = len(self._usage[user_id][feature])
            if count >= config["max"]:
                return False, config["max"] - count
            self._usage[user_id][feature].append(now)
            remaining = config["max"] - len(self._usage[user_id][feature])
            return True, remaining

    def reset_user(self, user_id: str):
        if user_id in self._usage:
            del self._usage[user_id]


global_rate_limiter = TokenBucketRateLimiter()
per_user_rate_limiter = PerUserRateLimiter()
