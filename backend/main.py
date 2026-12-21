"""Shim so `uvicorn main:app` works from backend/ (canonical: app.main:app)."""
from app.main import app  # noqa: F401
