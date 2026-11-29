import os
from typing import List
os.environ["DISABLE_SQLALCHEMY_CEXT"] = "1"
os.environ["HF_HUB_DISABLE_SYMLINKS_WARNING"] = "1"

from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "MarketPulse AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    DESCRIPTION: str = "Transformer-Based Financial Intelligence & Stock Market Analytics Platform"
    
    # Database
    DATABASE_URL: str = "sqlite:///./marketpulse.db"
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*"
    ]
    
    # ML Models
    FINBERT_MODEL_NAME: str = "ProsusAI/finbert"
    USE_GPU_IF_AVAILABLE: bool = False
    
    # News & Data Refresh Intervals (minutes)
    NEWS_REFRESH_INTERVAL_MINUTES: int = 15
    MARKET_DATA_REFRESH_INTERVAL_MINUTES: int = 5
    
    # Financial APIs (Configurable - defaults allow free/public feeds and yfinance)
    ALPHA_VANTAGE_API_KEY: str = os.getenv("ALPHA_VANTAGE_API_KEY", "")
    INDIAN_MARKET_API_KEY: str = os.getenv("INDIAN_MARKET_API_KEY", "")

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
