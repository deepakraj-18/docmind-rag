from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_samples():
    res = client.get("/samples")
    assert res.status_code == 200
    assert len(res.json()["documents"]) == 2


def test_chat_returns_cited_answer():
    res = client.post(
        "/chat",
        json={"question": "How do refunds work if I cancel after 14 days?", "documents": []},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["sources"]
    assert "[1]" in data["answer"]
    assert data["debug"]["total_chunks"] > 0


def test_chat_validation():
    res = client.post("/chat", json={"question": "", "documents": []})
    assert res.status_code == 422
