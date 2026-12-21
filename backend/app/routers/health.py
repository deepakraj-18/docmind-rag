from fastapi import APIRouter

from app.core.config import settings
from app.services.samples import SAMPLE_DOCUMENTS, SUGGESTED_QUESTIONS

router = APIRouter(tags=["meta"])


@router.get("/health")
def health():
    return {
        "status": "ok",
        "mode": settings.mode,
        "model": settings.openai_model if settings.mode == "llm" else None,
    }


@router.get("/samples")
def samples():
    return {"documents": SAMPLE_DOCUMENTS, "suggested_questions": SUGGESTED_QUESTIONS}
