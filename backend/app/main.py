"""DocMind API — RAG document chat backend (FastAPI).

Demo mode (no OPENAI_API_KEY): TF-IDF retrieval + extractive cited answer.
LLM mode (key set): retrieved passages ground an OpenAI chat completion.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import chat, health

app = FastAPI(title="DocMind API", version="1.0.0")

# Dev-friendly CORS; tighten CORS_ORIGINS to your frontend origin in production.
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(chat.router)
