from app.services.chunking import chunk_document
from app.services.graph import run_rag_graph
from app.services.retrieval import TfIdfIndex, extractive_answer, tokenize
from app.services.samples import SAMPLE_DOCUMENTS


def test_chunking_splits_with_overlap():
    text = "Sentence one about billing. " * 80
    chunks = chunk_document("d1", "Doc", text)
    assert len(chunks) > 1
    assert all(c.doc_id == "d1" for c in chunks)
    assert chunks[0].id == "d1:0"


def test_chunking_empty():
    assert chunk_document("d1", "Doc", "   ") == []


def test_tokenize_removes_stopwords():
    assert "the" not in tokenize("The refund policy and the billing cycle")
    assert "refund" in tokenize("The refund policy")


def test_retrieval_finds_refund_passage():
    index = TfIdfIndex(SAMPLE_DOCUMENTS)
    results = index.retrieve("How do refunds work if I cancel after 14 days?", top_k=4)
    assert results
    assert results[0].score >= results[-1].score
    assert any("refund" in r.text.lower() for r in results)


def test_extractive_answer_has_citations():
    index = TfIdfIndex(SAMPLE_DOCUMENTS)
    passages = index.retrieve("What does the Growth plan cost?", top_k=4)
    answer = extractive_answer("What does the Growth plan cost?", passages)
    assert "[1]" in answer
    assert "1,499" in answer


def test_graph_end_to_end_demo_mode():
    state = run_rag_graph("How long does the NovaFit battery last?", SAMPLE_DOCUMENTS)
    assert state["mode"] == "demo"  # no API key in test env
    assert state["sources"]
    assert state["total_chunks"] > 0
    assert "[1]" in state["answer"]


def test_graph_no_relevant_docs():
    state = run_rag_graph("quantum chromodynamics lattice gauge", SAMPLE_DOCUMENTS)
    assert "couldn't find" in state["answer"].lower() or state["sources"] == []
