from fastapi.testclient import TestClient
from main import app
client = TestClient(app)

def test_health():
    assert client.get("/health").json()["status"] == "ok"

def test_new_user_fallback():
    r = client.post("/recommendations", json={"events": [], "catalog": [{"id":"a"}]})
    assert r.status_code == 200
    assert r.json()["strategy"] == "new-user-popular-fallback"

def test_genre_ranking():
    payload = {"events":[{"user_id":"u1","content_id":"c1","genre":"Sci-Fi","watched_seconds":500}],
               "catalog":[{"id":"a","genre":"Drama"},{"id":"b","genre":"Sci-Fi"}]}
    assert client.post("/recommendations", json=payload).json()["items"][0]["id"] == "b"
