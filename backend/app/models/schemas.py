from pydantic import BaseModel, Field


class Document(BaseModel):
    id: str
    title: str
    text: str = Field(max_length=200_000)


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2_000)
    documents: list[Document] = Field(default_factory=list, max_length=20)
    top_k: int = Field(default=4, ge=1, le=8)


class Source(BaseModel):
    citation: int
    doc_title: str
    chunk_id: str
    score: float
    text: str


class DebugInfo(BaseModel):
    documents: int
    total_chunks: int
    retrieved: int
    chunk_size_chars: int
    chunk_overlap_chars: int
    retriever: str


class ChatResponse(BaseModel):
    answer: str
    mode: str
    note: str
    sources: list[Source]
    debug: DebugInfo
