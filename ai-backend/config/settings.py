# This is the config file for linkara AI microservice
# It controls database connection, api keys, service urls, model selection, embedding dimensions, ports

import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "postgresql://postgres:postgres@localhost:5432/sdgp"
    )
    GOOGLE_API_KEY: str = os.getenv("GOOGLE_API_KEY", "")
    AI_BACKEND_PORT: int = int(os.getenv("AI_BACKEND_PORT", 8000))
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:5000")
    NODE_BACKEND_URL: str = os.getenv("NODE_BACKEND_URL", "http://localhost:5001")
    
    # Gemini Model
    GEMINI_MODEL: str = "gemini-2.5-flash"
    EMBEDDING_MODEL: str = "text-embedding-004"
    EMBEDDING_DIMENSIONS: int = 768

settings = Settings()