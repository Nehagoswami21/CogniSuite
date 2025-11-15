import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables from .env file in project root
env_path = Path(__file__).parent.parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

class Settings(BaseSettings):
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "")
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    chroma_persist_dir: str = os.getenv("CHROMA_PERSIST_DIR", "./chroma_db")
    cors_origins: str = os.getenv("CORS_ORIGINS", "http://localhost:3000")
    backend_url: str = os.getenv("BACKEND_URL", "http://localhost:8000")
    frontend_port: int = int(os.getenv("FRONTEND_PORT", "3000"))
    tts_api_key: str = os.getenv("TTS_API_KEY", "")
    stt_api_key: str = os.getenv("STT_API_KEY", "")
    langchain_api_key: str = os.getenv("LANGCHAIN_API_KEY", "")
    langgraph_api_key: str = os.getenv("LANGGRAPH_API_KEY", "")

settings = Settings()