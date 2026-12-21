# StreamSphere Local Smoke Test Evidence

Date: 2026-12-22

Command: `.\scripts\smoke-test.ps1`

| Service | Endpoint | Result |
|---|---|---|
| API | http://localhost:4002/health | HTTP 200 |
| Database readiness | http://localhost:4002/api/v1/health/ready | HTTP 200 |
| Analytics | http://localhost:8011/health | HTTP 200 |
| Frontend | http://localhost:3006 | HTTP 200 |

Result: All four local smoke tests passed.

Scope: This verifies the local Docker deployment only. It does not establish production cloud availability, HTTPS, CDN delivery, backup/restore, or external integrations.
