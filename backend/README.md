# DocMind Backend — Python FastAPI + LangGraph

RAG pipeline orchestrated as a LangGraph `StateGraph`
(`retrieve → grade → generate → format_citations`), LangChain
`RecursiveCharacterTextSplitter` chunking, local TF-IDF retrieval,
optional OpenAI generation when `OPENAI_API_KEY` is set.

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

pip install -r requirements-dev.txt
python -m pytest tests/ -q
```

Endpoints: `GET /health`, `GET /samples`, `POST /chat` — see
`../docs/API.md`. Interactive docs at `http://localhost:8000/docs`.
Layout: `app/routers`, `app/services` (graph, chunking, retrieval, llm,
samples), `app/models/schemas.py`, `app/core/config.py`.
