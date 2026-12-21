# Architecture

- **Next.js web** owns presentation, navigation, discovery, and account UI.
- **Express API** owns identity, catalog, subscription entitlement, playback-session authorization, playlists, and watch-progress commands.
- **PostgreSQL** is the authoritative system of record via Prisma.
- **Redis** is provisioned for caching and job coordination; queue consumers are an extension point, not yet implemented.
- **FastAPI** owns recommendation ranking and viewing analytics derived from submitted events; it does not own account or subscription records.

```mermaid
flowchart LR
  Viewer --> Web[Next.js App]
  Web --> API[Express REST API]
  API --> DB[(PostgreSQL)]
  API --> Cache[(Redis)]
  API --> Analytics[FastAPI Recommendations]
  API --> Storage[Object Storage Adapter - pending]
  API --> CDN[Signed CDN Adapter - pending]
```

Playback authorization is server-side and returns a short-lived signed demo token only when an active subscription exists. A real streaming deployment must validate the token at the media origin/CDN and revoke or expire sessions server-side.
