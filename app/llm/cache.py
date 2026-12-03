import json
import hashlib
import time
from typing import Any, Callable, Awaitable
from app.core.database import supabase


async def get_cached_or_generate(
    cache_key: str,
    generate_fn: Callable[[], Awaitable[Any]],
    ttl_seconds: int = 604800,
) -> tuple[Any, bool]:
    try:
        result = (
            supabase.table("llm_cache")
            .select("cached_data, created_at")
            .eq("cache_key", cache_key)
            .execute()
        )
        if result.data and len(result.data) > 0:
            cached = result.data[0]
            created_at = cached.get("created_at")
            if created_at:
                if isinstance(created_at, str):
                    from datetime import datetime
                    created_at = datetime.fromisoformat(created_at.replace("Z", "+00:00"))
                    created_at = created_at.timestamp()
                age = time.time() - created_at
                if age < ttl_seconds:
                    data = cached.get("cached_data")
                    if isinstance(data, str):
                        data = json.loads(data)
                    return data, True
    except Exception:
        pass

    result = await generate_fn()

    try:
        data_str = json.dumps(result) if not isinstance(result, str) else result
        supabase.table("llm_cache").upsert(
            {
                "cache_key": cache_key,
                "cached_data": data_str,
                "created_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            },
            on_conflict="cache_key",
        ).execute()
    except Exception:
        pass

    return result, False


def make_cache_key(prefix: str, *args) -> str:
    raw = "|".join(str(a) for a in args)
    hash_val = hashlib.sha256(raw.encode()).hexdigest()[:16]
    return f"{prefix}:{hash_val}"
