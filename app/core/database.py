from supabase import Client, create_client
from app.core.config import settings


def get_supabase_client() -> Client:
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)


def get_anon_supabase_client() -> Client:
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)


supabase: Client = get_supabase_client()
anon_supabase: Client = get_anon_supabase_client()
