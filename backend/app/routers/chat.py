from fastapi import APIRouter

from app.models.schemas import ChatRequest, ChatResponse, DebugInfo, Source
from app.services.chunking import CHUNK_OVERLAP, CHUNK_SIZE
from app.services.graph import LANGGRAPH_AVAILABLE, run_rag_graph
from app.services.samples import SAMPLE_DOCUMENTS

router = APIRouter(tags=["chat"])


@router.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest) -> ChatResponse:
    documents = [d.model_dump() for d in req.documents] or SAMPLE_DOCUMENTS
    # LangGraph pipeline: retrieve -> grade -> generate -> format_citations
    state = run_rag_graph(req.question, documents, top_k=req.top_k)
    sources = [Source(**s) for s in state.get("sources", [])]
    return ChatResponse(
        answer=state["answer"],
        mode=state["mode"],
        note=state["note"],
        sources=sources,
        debug=DebugInfo(
            documents=len(documents),
            total_chunks=state.get("total_chunks", 0),
            retrieved=len(sources),
            chunk_size_chars=CHUNK_SIZE,
            chunk_overlap_chars=CHUNK_OVERLAP,
            retriever=(
                "LangGraph (retrieve→grade→generate→cite) · TF-IDF + cosine"
                if LANGGRAPH_AVAILABLE
                else "Sequential fallback · TF-IDF + cosine"
            ),
        ),
    )
