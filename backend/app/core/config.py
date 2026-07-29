from typing import List, Optional
from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Core application configuration loaded from environment variables (.env).
    Follows enterprise validation patterns using Pydantic Settings v2.
    """
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )

    # App General Settings
    PROJECT_NAME: str = "Docly - AI Research & Documental Intelligence Platform"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"
    SECRET_KEY: str = "enterprise-super-secret-key-change-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    @property
    def cors_origins(self) -> List[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]

    # Database URLs
    DATABASE_URL: str = "postgresql+asyncpg://cognidoc:cognidoc_secret_pass@localhost:5432/cognidoc_db"
    DATABASE_SYNC_URL: str = "postgresql://cognidoc:cognidoc_secret_pass@localhost:5432/cognidoc_db"

    # Redis & Celery
    REDIS_URL: str = "redis://localhost:6379/0"
    CELERY_BROKER_URL: str = "redis://localhost:6379/1"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/2"

    # Vector DB
    VECTOR_DB_PROVIDER: str = "qdrant"
    QDRANT_HOST: str = "localhost"
    QDRANT_PORT: int = 6333
    QDRANT_API_KEY: Optional[str] = None
    QDRANT_COLLECTION_NAME: str = "cognidoc_embeddings"
    EMBEDDING_DIMENSION: int = 384

    # Storage (AWS S3 / MinIO)
    STORAGE_PROVIDER: str = "minio"
    AWS_ACCESS_KEY_ID: str = "minioadmin"
    AWS_SECRET_ACCESS_KEY: str = "minioadmin123"
    AWS_REGION: str = "us-east-1"
    S3_BUCKET_NAME: str = "cognidoc-documents"
    S3_ENDPOINT_URL: Optional[str] = "http://localhost:9000"
    USE_SSL: bool = False

    # AI / LLM Keys
    PRIMARY_LLM_PROVIDER: str = "groq"
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL: str = "gemini-1.5-pro-latest"
    GEMINI_FLASH_MODEL: str = "gemini-1.5-flash-latest"

    GROQ_API_KEY: Optional[str] = None
    GROQ_MODEL: str = "llama-3.3-70b-versatile"

    OPENAI_API_KEY: Optional[str] = None
    EMBEDDING_MODEL: str = "text-embedding-3-large"

    OLLAMA_BASE_URL: str = "http://localhost:11434"
    LOCAL_LLM_MODEL: str = "llama3.1"

    # Scientific API
    CROSSREF_MAILTO: str = "research@cognidoc.ai"

    # Security & Limits
    RATE_LIMIT_DEFAULT: str = "100/minute"
    MAX_UPLOAD_SIZE_MB: int = 50
    VIRUS_SCAN_HOOK_ENABLED: bool = False


settings = Settings()
