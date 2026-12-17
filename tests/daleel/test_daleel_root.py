"""The root of the question rides on the Daleel response, so a saved passage can be filed by it."""
from fastapi.testclient import TestClient

from backend.main import app
from backend.routers import daleel
from backend.services.dictionary import roots

client = TestClient(app)


def test_a_one_word_arabic_question_returns_its_root_and_english_none(monkeypatch):
    monkeypatch.setattr(roots, "root_of", lambda word: "كتب")
    monkeypatch.setattr(daleel, "is_built", lambda: False)  # the root rides on every answer, built index or not
    assert client.get("/api/daleel", params={"q": "كِتَاب"}).json()["root"] == "كتب"
    assert client.get("/api/daleel", params={"q": "book"}).json()["root"] == ""
