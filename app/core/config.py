from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "SkillPath"
    DEBUG: bool = False

    # Neon Postgres (pooled connection for the app, direct for migrations)
    DATABASE_URL: str = ""
    DATABASE_URL_UNPOOLED: str = ""

    # Neon Managed Better Auth
    NEON_AUTH_BASE_URL: str = ""
    NEON_AUTH_JWKS_URL: str = ""

    LLM_PROVIDER: str = "gemini"
    LLM_MODEL: str = "gemini-3.5-flash-lite"
    GEMINI_API_KEY: str = ""
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_API_KEY: str = "ollama"
    OLLAMA_MODEL: str = ""
    LLM_RPM_LIMIT: int = 10

    CORS_ORIGINS: list[str] | str = ["http://localhost:3000", "http://localhost:5173"]
    STORAGE_BUCKET: str = "pathup-assets"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
