# StreamSphere

Premium OTT discovery and subscription platform starter. Built with Next.js, TypeScript, Express, Prisma/PostgreSQL, FastAPI, Redis and Docker Compose.

## Quick start (Windows PowerShell)

1. Install Node.js 22+, Git, Docker Desktop and Python 3.12.
2. Extract this ZIP.
3. In the project folder run:

```powershell
Copy-Item .env.example .env
npm install
docker compose up -d postgres redis
npm run db:generate
npm run db:migrate
```

4. In terminal 1:

```powershell
npm run dev
```

5. In terminal 2:

```powershell
npm run dev:web
```

6. In terminal 3:

```powershell
Set-Location .\services\analytics
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

Open http://localhost:3000. API health: http://localhost:4000/health. Analytics: http://localhost:8001/health.

## Tests and build

```powershell
npm test
npm run build
Set-Location .\services\analytics
pytest
```

## Docker

`docker compose up --build` builds all services. The first build may take several minutes. If running the API outside Docker, make sure PostgreSQL is running and `.env` contains the local `DATABASE_URL`.

## Important demo limitations

- The homepage uses curated sample catalog content when the database is empty; this is visibly sample/demo content.
- The API's catalog fallback is demo-only. Watch progress and playlists use in-memory fallback storage and are not durable across restarts.
- Subscription-gated playback requires a real active subscription row and published content in PostgreSQL. No real payment processor is connected.
- Playback token is a signed demo token. A production CDN/media origin must validate it, enforce expiry/revocation, and protect the media bytes.
- No real video upload/transcoding, object storage, CDN, email, payment provider, or production deployment is configured.
- Set a strong JWT_SECRET and configure HTTPS, secrets, backups, monitoring, and provider webhooks before production use.

## Repository

GitHub: https://github.com/adarshtiwari21092003/StreamSphere

See `docs/ASSESSMENT-MATRIX.md` for the honest status of all 15 assessments, `docs/ARCHITECTURE.md` for boundaries, and `docs/INCIDENT-RUNBOOK.md` for incident exercises.
