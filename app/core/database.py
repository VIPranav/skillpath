"""Neon Postgres access.

The FastAPI app talks to Neon through a direct psycopg connection pool.
app.core.postgrest provides a PostgREST-compatible query builder so the
existing supabase.table(...) call sites keep working unchanged.
"""

from typing import Optional

from app.core.config import settings
from app.core.postgrest import PostgresClient, PostgrestError, PostgrestResponse


def _create_client() -> Optional[PostgresClient]:
    if not settings.DATABASE_URL:
        return None
    return PostgresClient(settings.DATABASE_URL)


def get_supabase_client() -> PostgresClient:
    client = _create_client()
    if client is None:
        raise RuntimeError("DATABASE_URL is required")
    return client


def get_anon_supabase_client() -> PostgresClient:
    return get_supabase_client()


supabase: Optional[PostgresClient] = _create_client()
anon_supabase: Optional[PostgresClient] = supabase

__all__ = [
    "PostgrestError",
    "PostgrestResponse",
    "supabase",
    "anon_supabase",
    "get_supabase_client",
    "get_anon_supabase_client",
]
