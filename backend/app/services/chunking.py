"""Document chunking via LangChain's RecursiveCharacterTextSplitter.

The splitter tries paragraph -> line -> sentence -> word boundaries, so
chunks stay semantically coherent. Overlap preserves context across cuts.
"""
from dataclasses import dataclass

from langchain_text_splitters import RecursiveCharacterTextSplitter

CHUNK_SIZE = 700
CHUNK_OVERLAP = 140

_splitter = RecursiveCharacterTextSplitter(
    chunk_size=CHUNK_SIZE,
    chunk_overlap=CHUNK_OVERLAP,
    separators=["\n\n", "\n", ". ", " ", ""],
)


@dataclass
class Chunk:
    id: str
    doc_id: str
    doc_title: str
    index: int
    text: str
    score: float = 0.0


def chunk_document(doc_id: str, title: str, text: str) -> list[Chunk]:
    text = text.replace("\r\n", "\n").strip()
    if not text:
        return []
    pieces = [p.strip() for p in _splitter.split_text(text) if p.strip()]
    return [
        Chunk(id=f"{doc_id}:{i}", doc_id=doc_id, doc_title=title, index=i, text=piece)
        for i, piece in enumerate(pieces)
    ]
