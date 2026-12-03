from httpx import Client as HttpxClient
from supabase import Client, ClientOptions, create_client

from app.core.config import settings


def _create_client(api_key: str) -> Client:
    options = ClientOptions(httpx_client=HttpxClient(timeout=30.0))
    return create_client(settings.SUPABASE_URL, api_key, options=options)


def get_supabase_client() -> Client:
    if not settings.SUPABASE_URL or not settings.SUPABASE_SERVICE_KEY:
        raise RuntimeError("SUPABASE_URL and SUPABASE_SERVICE_KEY are required")
    return _create_client(settings.SUPABASE_SERVICE_KEY)


def get_anon_supabase_client() -> Client:
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        raise RuntimeError("SUPABASE_URL and SUPABASE_ANON_KEY are required")
    return _create_client(settings.SUPABASE_ANON_KEY)


def _create_service_client() -> Client | None:
    if not settings.SUPABASE_URL or not settings.SUPABASE_SERVICE_KEY:
        return None
    return _create_client(settings.SUPABASE_SERVICE_KEY)


def _create_anon_client() -> Client | None:
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        return None
    return _create_client(settings.SUPABASE_ANON_KEY)


supabase: Client | None = _create_service_client()
anon_supabase: Client | None = _create_anon_client()
