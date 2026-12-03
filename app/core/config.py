from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "PathUp"
    DEBUG: bool = False
    
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_KEY: str = ""
    SUPABASE_ANON_KEY: str = ""
    
    LLM_PROVIDER: str = "gemini"
    LLM_MODEL: str = "gemini-2.0-flash"
    GEMINI_API_KEY: str = ""
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_API_KEY: str = "ollama"
    LLM_RPM_LIMIT: int = 10
    
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173"]
    STORAGE_BUCKET: str = "pathup-assets"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
