# Architecture

DocMind is a two-service monorepo: a React + TypeScript frontend and a
Python FastAPI backend. The backend orchestrates the RAG pipeline with
**LangGraph**, chunks documents with **LangChain text splitters**, retrieves
with local **TF-IDF**, and optionally generates with **OpenAI**.

## End-to-end flow

```mermaid
flowchart TD
    A[Upload .txt/.md or paste text<br/>or use preloaded samples] --> B[Frontend keeps documents in state]
    B --> C[POST /chat<br/>question + documents]
    C --> D[LangChain RecursiveCharacterTextSplitter<br/>700 chars, 140 overlap]
    D --> E[TF-IDF index<br/>tokenize, stopwords, IDF weights]
    E --> F{{LangGraph StateGraph}}
    F --> G[retrieve node<br/>cosine similarity, top-k]
    G --> H[grade node<br/>filter weak passages, score &lt; 40% of top]
    H --> I{OPENAI_API_KEY set?}
    I -->|yes| J[generate node<br/>OpenAI chat, grounded prompt]
    I -->|no| K[generate node<br/>extractive verbatim answer]
    J --> L[format_citations node<br/>number sources 1..n]
    K --> L
    L --> M[JSON: answer + citations + sources + debug]
    M --> N[Reading UI: answer, superscript citations,<br/>sources panel, debug panel]
```

## LangGraph graph

```mermaid
flowchart LR
    START --> retrieve --> grade --> generate --> format_citations --> END
```

State is a typed dict (`RagState` in `backend/app/services/graph.py`):
`question, documents, top_k, total_chunks, passages, graded, answer, mode,
note, sources`. Each node is a plain function, so extending the pipeline is
adding a node/edge — e.g. query rewriting before retrieve, a reranker after
grade, a conditional web-search fallback when grading finds nothing, or
human-in-the-loop approval before generate. If `langgraph` cannot be
imported at runtime, the same node functions run sequentially as a fallback
with identical behaviour.

## Why TF-IDF instead of embeddings (for now)?

- **Zero-cost demo:** no embedding API key, no vector DB to run; anyone can
  clone and run it instantly — important for a portfolio link.
- **Deterministic & inspectable:** scores are explainable in the debug panel.
- **Swap path is clean:** retrieval sits behind `TfIdfIndex.retrieve()`.
  Production version: embed chunks (OpenAI `text-embedding-3-small` or a
  local model), store in **pgvector (Supabase)** or Chroma, hybrid
  BM25 + vector search, cross-encoder rerank. The LangGraph nodes, citation
  format, and frontend do not change.

## Libraries

| Library | Where | Purpose |
|---|---|---|
| `langgraph` | backend | StateGraph orchestration of retrieve→grade→generate→cite |
| `langchain-text-splitters` | backend | `RecursiveCharacterTextSplitter` chunking |
| `langchain-core` | backend | LangChain base (splitter dependency / future chains) |
| `fastapi` + `uvicorn` | backend | API server |
| `pydantic` | backend | Request/response schemas |
| `react` + `typescript` + `vite` | frontend | Chat UI |

Exact resolved versions are whatever `pip install -r requirements.txt`
selects for the pinned ranges; check with `pip freeze | grep -i lang`.

## Data & security notes

- Documents are sent per-request and indexed in memory; nothing is persisted
  server-side in this version.
- `OPENAI_API_KEY` is read only on the backend, never exposed to the browser.
- CORS defaults to `*` for local dev; set `CORS_ORIGINS` in production.
