# API Reference

Base URL (local): `http://localhost:8000` · Interactive docs: `/docs`

## GET /health

```bash
curl localhost:8000/health
```
```json
{"status": "ok", "mode": "demo", "model": null}
```
`mode` is `llm` (with model name) when `OPENAI_API_KEY` is set.

## GET /samples

Preloaded sample documents + suggested questions used by the frontend.

```bash
curl localhost:8000/samples
```

## POST /chat

Runs the LangGraph pipeline: retrieve → grade → generate → format citations.
Send `documents: []` to use the sample documents.

```bash
curl -X POST localhost:8000/chat \
  -H 'Content-Type: application/json' \
  -d '{"question":"How do refunds work if I cancel after 14 days?","documents":[],"top_k":4}'
```

Request:

| Field | Type | Notes |
|---|---|---|
| `question` | string, 1–2000 chars | required |
| `documents` | `[{id, title, text}]`, max 20 | empty = sample docs |
| `top_k` | int 1–8, default 4 | passages to retrieve |

Response:

```json
{
  "answer": "If you cancel within the first 14 days ... [1] After 14 days ... [1]",
  "mode": "demo",
  "note": "Demo mode (no API key) — extractive answer composed verbatim from the top passages.",
  "sources": [
    {"citation": 1, "doc_title": "Acme Cloud — Support & Billing FAQ",
     "chunk_id": "sample-support:2", "score": 0.4123, "text": "Refunds. If you cancel..."}
  ],
  "debug": {"documents": 2, "total_chunks": 9, "retrieved": 3,
            "chunk_size_chars": 700, "chunk_overlap_chars": 140,
            "retriever": "LangGraph (retrieve→grade→generate→cite) · TF-IDF + cosine"}
}
```

Errors: `422` on validation failure (e.g. empty question).
