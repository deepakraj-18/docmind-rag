"""Local TF-IDF retrieval + extractive (demo-mode) answer composition.

No embeddings, no vector DB, no API calls: deterministic and inspectable.
Production swap: embeddings + pgvector behind the same retrieve() contract.
"""
import math
import re
from collections import Counter

from app.services.chunking import Chunk, chunk_document

STOPWORDS = set(
    "a an the and or but if then else when at by for with about against between into through during before after above below to from up down in out on off over under again further once here there all any both each few more most other some such no nor not only own same so than too very can will just should now i you he she it we they me him her us them my your his its our their what which who whom this that these those am is are was were be been being have has had having do does did doing would could shall may might must as of".split()
)


def tokenize(text: str) -> list[str]:
    tokens = re.sub(r"[^a-z0-9\s-]", " ", text.lower()).split()
    return [t.strip("-") for t in tokens if len(t.strip("-")) > 1 and t.strip("-") not in STOPWORDS]


class TfIdfIndex:
    def __init__(self, documents: list[dict]):
        self.chunks: list[Chunk] = []
        for doc in documents:
            self.chunks.extend(chunk_document(doc["id"], doc["title"], doc["text"]))
        doc_freq: Counter = Counter()
        term_freqs: list[Counter] = []
        for chunk in self.chunks:
            tf = Counter(tokenize(chunk.text))
            term_freqs.append(tf)
            doc_freq.update(tf.keys())
        n = len(self.chunks)
        self.idf = {t: math.log((n + 1) / (df + 1)) + 1 for t, df in doc_freq.items()}
        self.vectors: list[dict[str, float]] = []
        for tf in term_freqs:
            vec = {t: (1 + math.log(c)) * self.idf.get(t, 1.0) for t, c in tf.items()}
            norm = math.sqrt(sum(v * v for v in vec.values())) or 1.0
            self.vectors.append({t: v / norm for t, v in vec.items()})

    def retrieve(self, question: str, top_k: int = 4) -> list[Chunk]:
        q_tf = Counter(tokenize(question))
        if not q_tf or not self.chunks:
            return []
        q_vec = {t: (1 + math.log(c)) * self.idf.get(t, 1.0) for t, c in q_tf.items()}
        norm = math.sqrt(sum(v * v for v in q_vec.values())) or 1.0
        q_vec = {t: v / norm for t, v in q_vec.items()}
        scored = []
        for chunk, vec in zip(self.chunks, self.vectors):
            score = sum(w * vec.get(t, 0.0) for t, w in q_vec.items())
            if score > 0.01:
                scored.append(Chunk(chunk.id, chunk.doc_id, chunk.doc_title, chunk.index, chunk.text, round(score, 4)))
        return sorted(scored, key=lambda c: c.score, reverse=True)[:top_k]


def extractive_answer(question: str, passages: list[Chunk]) -> str:
    """Demo mode: stitch most relevant verbatim sentences with citations."""
    if not passages:
        return ("I couldn't find anything relevant in the loaded documents. "
                "Try rephrasing, or add a document that covers this topic.")
    query_terms = set(tokenize(question))
    picked = []
    for i, passage in enumerate(passages):
        sentences = re.split(r"(?<=[.!?])\s+", re.sub(r"\s+", " ", passage.text))
        for sentence in sentences:
            sentence = sentence.strip()
            if len(sentence) <= 25:
                continue
            terms = tokenize(sentence)
            hits = sum(1 for t in terms if t in query_terms)
            if hits:
                picked.append((hits / math.sqrt(len(terms) or 1), i + 1, sentence))
    if not picked:
        return re.sub(r"\s+", " ", passages[0].text)[:420] + "… [1]"
    picked.sort(reverse=True)
    seen, chosen = set(), []
    for _score, citation, sentence in picked:
        key = sentence[:60].lower()
        if key in seen:
            continue
        seen.add(key)
        chosen.append((citation, sentence))
        if len(chosen) >= 4:
            break
    chosen.sort()
    return " ".join(f"{s} [{c}]" for c, s in chosen)
