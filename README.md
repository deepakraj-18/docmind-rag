# DocMind — RAG Document Chat

Ask questions about your documents and get answers **grounded in the source
text, with inline citations**, a sources panel showing the exact passages,
and a retrieval debug panel. A complete, inspectable RAG pipeline:
upload → chunk → index → retrieve → grade → generate → cite.

**Stack:** React + TypeScript (Vite) · Python FastAPI · **LangGraph**
orchestration · **LangChain** text splitters · local TF-IDF retrieval ·
optional OpenAI generation. **Works with no API key** (demo mode).

## Features

- Upload `.txt`/`.md` or paste text; two sample documents preloaded
- LangChain `RecursiveCharacterTextSplitter` chunking (700 chars, 140 overlap)
- LangGraph `StateGraph`: `retrieve → grade → generate → format_citations`
- TF-IDF + cosine retrieval, fully local, zero-cost, deterministic
- Demo mode: extractive verbatim answers with citations (no hallucination)
- LLM mode: set `OPENAI_API_KEY`, same passages ground a generated answer
- Superscript citations linking to a sources list with match scores,
  retrieval details table
- Suggested questions, typing effect, loading/empty/error states
- Warm paper light theme by default, muted dark theme, responsive
  layout, backend tests. Design notes: [docs/DESIGN.md](docs/DESIGN.md)

## Architecture

```mermaid
flowchart LR
    U[User] --> FE[React + TS frontend]
    FE -->|POST /chat| API[FastAPI]
    API --> SP[LangChain splitter] --> IDX[TF-IDF index]
    IDX --> G{{LangGraph}}
    G --> R[retrieve] --> GR[grade] --> GEN[generate<br/>LLM or extractive] --> CITE[format citations]
    CITE --> FE
```

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) ·
[docs/DESIGN.md](docs/DESIGN.md) · [docs/API.md](docs/API.md)

## Project structure

```
docmind-rag/
├── frontend/                  React + TypeScript (Vite)
│   └── src/
│       ├── components/        Sidebar, ChatMessage, SourcesPanel, DebugPanel, Composer
│       ├── hooks/useChat.ts   chat state + typing effect
│       ├── lib/api.ts         typed API client
│       └── types/index.ts     shared types
├── backend/                   Python FastAPI
│   ├── app/
│   │   ├── main.py            app factory, CORS, routers
│   │   ├── core/config.py     env settings
│   │   ├── models/schemas.py  pydantic request/response models
│   │   ├── routers/           health.py (/health, /samples), chat.py (/chat)
│   │   └── services/
│   │       ├── graph.py       LangGraph StateGraph pipeline
│   │       ├── chunking.py    LangChain RecursiveCharacterTextSplitter
│   │       ├── retrieval.py   TF-IDF index + extractive answer
│   │       ├── llm.py         optional OpenAI call (stdlib only)
│   │       └── samples.py     preloaded sample documents
│   └── tests/                 pytest: chunking, retrieval, graph, API
├── docs/                      ARCHITECTURE.md, DESIGN.md, API.md
├── sample-data/               sample documents as .md files
├── docker-compose.yml
└── Makefile
```

## Prerequisites

- Python 3.11+ · Node.js 18+ · (optional) Docker · (optional) OpenAI API key

## Setup & run

Backend (terminal 1):

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Optional LLM mode: `OPENAI_API_KEY=sk-... uvicorn app.main:app --reload --port 8000`

Frontend (terminal 2):

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173  (proxies /api -> :8000)
```

Or with Make / Docker from the repo root:

```bash
make install         # backend venv + deps, frontend npm install
make dev-backend     # terminal 1
make dev-frontend    # terminal 2
make test            # backend pytest suite
make build           # frontend production build
docker compose up --build   # frontend :5173, backend :8000
```

## Environment variables

| Where | Variable | Purpose |
|---|---|---|
| backend | `OPENAI_API_KEY` | Optional; enables LLM answers (server-side only) |
| backend | `OPENAI_MODEL` | Optional, default `gpt-4o-mini` |
| backend | `CORS_ORIGINS` | Comma-separated frontend origins (default `*`) |
| frontend | `VITE_API_URL` | Deployed backend origin; empty in local dev |

## Tests & build

```bash
cd backend && source .venv/bin/activate
pip install -r requirements-dev.txt
python -m pytest tests/ -q

cd ../frontend && npm run build
```

## Demo script (2 minutes)

1. Open the app — sample docs preloaded, badge shows demo/LLM mode.
2. Click *"How do refunds work if I cancel after 14 days?"* — answer cites
   `[1]`, sources panel shows the exact refund passage, debug panel shows
   chunk scores.
3. Upload your own `.md` (or paste text), ask a question only it can answer.
4. Ask something not in the documents — it says so instead of hallucinating.
5. Toggle light theme; resize to mobile width.

## Deploy

- **Frontend → Vercel:** root directory `frontend`, preset Vite,
  env `VITE_API_URL=https://<your-backend>`.
- **Backend → Render/Railway/Fly:** root directory `backend`,
  build `pip install -r requirements.txt`,
  start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`,
  env `OPENAI_API_KEY` (optional), `CORS_ORIGINS=https://<your-frontend>`.
  `backend/Dockerfile` included for container hosts.

## Roadmap

- Embeddings + pgvector (Supabase) / Chroma, hybrid BM25+vector, reranking
- PDF/DOCX ingestion, persistent per-user document collections, auth
- Streaming responses (SSE), conversation memory, query-rewrite node
- Evals: golden Q&A set, citation accuracy + retrieval recall in CI
- Rate limiting and per-user cost tracking

## Honest limitations

- TF-IDF is keyword-based; paraphrases with no shared terms can be missed
  (embeddings are the documented swap).
- Documents are indexed in memory per request — right for demo/portfolio,
  not large corpora.
- Demo answers are extractive (quoted sentences), by design: no key, no
  hallucination. LLM mode is fluent but still only as good as retrieval.
- No auth/persistence yet; a public deployment is usable by anyone with the URL.
