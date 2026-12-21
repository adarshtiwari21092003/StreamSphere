# Analytics and Recommendations Service
Run with `uvicorn main:app --reload --port 8001`. Interactive API docs are available at `/docs`.
The recommendation endpoint uses synthetic viewing events and genre affinity; new users receive a catalog fallback.
Run tests with `pytest`. This service receives derived event payloads and does not own user/subscription records.
