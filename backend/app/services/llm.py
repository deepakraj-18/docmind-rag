"""Optional OpenAI generation, grounded in retrieved passages.

Uses only the standard library (urllib) so the backend stays dependency-light.
The API key is read server-side from the environment and never sent to clients.
"""
import json
import urllib.request

from app.core.config import settings
from app.services.chunking import Chunk

SYSTEM_PROMPT = (
    "You answer questions using ONLY the numbered context passages. "
    "Cite every claim with [1], [2], etc. matching the passage numbers. "
    "If the context does not contain the answer, say so plainly. "
    "Be concise and specific."
)


def llm_answer(question: str, passages: list[Chunk]) -> str:
    context = "\n\n".join(
        f"[{i + 1}] (from \"{p.doc_title}\")\n{p.text}" for i, p in enumerate(passages)
    )
    payload = {
        "model": settings.openai_model,
        "temperature": 0.2,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {question}"},
        ],
    }
    req = urllib.request.Request(
        "https://api.openai.com/v1/chat/completions",
        data=json.dumps(payload).encode(),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {settings.openai_api_key}",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = json.loads(resp.read())
    return data["choices"][0]["message"]["content"].strip()
