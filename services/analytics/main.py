from fastapi import FastAPI
from pydantic import BaseModel, Field
from collections import Counter

app = FastAPI(title="StreamSphere Analytics", version="1.0.0")

class WatchEvent(BaseModel):
    user_id: str = Field(min_length=1, max_length=100)
    content_id: str = Field(min_length=1, max_length=100)
    genre: str = Field(min_length=1, max_length=50)
    watched_seconds: int = Field(ge=0, le=86400)

class RecommendationRequest(BaseModel):
    events: list[WatchEvent] = Field(default_factory=list, max_length=1000)
    catalog: list[dict] = Field(default_factory=list, max_length=1000)

@app.get("/health")
def health():
    return {"status": "ok", "service": "analytics"}

@app.post("/recommendations")
def recommendations(payload: RecommendationRequest):
    if not payload.events:
        return {"items": payload.catalog[:5], "strategy": "new-user-popular-fallback"}
    weights = Counter()
    for event in payload.events:
        weights[event.genre] += min(event.watched_seconds, 7200)
    ranked = sorted(payload.catalog, key=lambda item: weights.get(item.get("genre", ""), 0), reverse=True)
    return {"items": ranked[:10], "strategy": "genre-affinity", "genre_weights": dict(weights)}

@app.post("/analytics/summary")
def summary(events: list[WatchEvent]):
    total = sum(e.watched_seconds for e in events)
    return {"events": len(events), "watch_seconds": total, "top_genres": Counter(e.genre for e in events).most_common(5)}
