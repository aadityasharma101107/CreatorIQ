from pydantic_settings import BaseSettings, SettingsConfigDict
import os


class Settings(BaseSettings):
    # Project Metadata
    PROJECT_NAME: str = "Creator Content Analytics Platform"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "production"

    # Primary Database: PostgreSQL (Users, RBAC, Social Accounts, Aggregated Metrics)
    # POSTGRES_URL: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/creator_analytics"
    POSTGRES_URL: str = "mysql+pymysql://root:Admin123!@127.0.0.1:3306/internship_db"

    # Secondary Database: MongoDB (Raw API Payloads & Unstructured Social Logs)
    MONGO_URL: str = "mongodb://mongodb:27017"
    MONGO_DB_NAME: str = "creator_analytics_raw"

    # Cache & Celery Broker: Redis
    REDIS_URL: str = "redis://redis:6379/0"

    # JWT Authentication Settings
    SECRET_KEY: str = "CHANGE_THIS_TO_A_STRONG_256_BIT_SECRET_KEY_IN_ENV"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Frontend CORS Origin (React + Vite)
    # FRONTEND_URL: str = "http://localhost:5173"
    FRONTEND_URL: str = "https://creator-iq-xi-fawn.vercel.app"
    CORS_ORIGINS: str = "http://localhost:5173,https://creator-iq-xi-fawn.vercel.app"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.CORS_ORIGINS.split(",") if o.strip()]

    # Live social connetor settings 
    LIVE_API_TIMEOUT_SECONDS: float = 10.0
    ENABLE_LIVE_SOCIAL_CONNECTORS: bool = True


    # OAuth2 & Platform API Keys (Optional at startup; required when connecting platforms)
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    GOOGLE_REDIRECT_URI: str = "https://creatoriq-p5gv.onrender.com/api/v1/oauth/youtube/callback"
    YOUTUBE_API_KEY: str = ""
    META_APP_ID: str = ""          # Used for Instagram & Facebook Graph APIs
    META_APP_SECRET: str = ""
    META_ACCESS_TOKEN: str = ""
    META_IG_USER_ID: str = ""
    TIKTOK_CLIENT_KEY: str = ""
    TIKTOK_CLIENT_SECRET: str = ""
    LINKEDIN_CLIENT_ID: str = ""
    LINKEDIN_CLIENT_SECRET: str = ""
    X_CLIENT_ID: str = ""
    X_CLIENT_SECRET: str = ""
    X_BEARER_TOKEN: str = ""
    INSTAGRAM_CLIENT_ID: str = ""
    INSTAGRAM_CLIENT_SECRET: str = ""
    INSTAGRAM_REDIRECT_URI: str = "http://localhost:8000/api/v1/oauth/instagram/callback"
    FACEBOOK_REDIRECT_URI: str = "http://localhost:8000/api/v1/oauth/facebook/callback"
    LINKEDIN_REDIRECT_URI: str = "http://localhost:8000/api/v1/oauth/linkedin/callback"
    X_REDIRECT_URI: str = "http://localhost:8000/api/v1/oauth/x/callback"
    TIKTOK_REDIRECT_URI: str = "http://localhost:8000/api/v1/oauth/tiktok/callback"


    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()