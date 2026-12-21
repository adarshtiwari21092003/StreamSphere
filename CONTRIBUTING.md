# Contributing to StreamSphere

## Development setup
1. Install Node.js, npm, Python and Docker Desktop.
2. Clone the repository.
3. Copy `.env.example` to `.env` and configure local development values.
4. Install dependencies with `npm install`.
5. Start infrastructure using `docker compose up -d`.
6. Run database generation and migrations using the project scripts.

## Branch workflow
1. Start from the latest `main` branch.
2. Create a focused feature branch.
3. Make small, reviewable changes.
4. Run relevant API tests, analytics tests and production builds.
5. Run `git diff --check`.
6. Commit with a descriptive message.
7. Push the branch and open a pull request.
8. Review CI results before merging.

## Commit message examples
- feat: add playlist persistence
- fix: handle playback authorization errors
- test: cover progress endpoints
- docs: update API documentation
- chore: update Docker configuration

## Quality expectations
- Never commit `.env`, credentials or private keys.
- Keep secrets in environment variables.
- Add tests for changed API behavior.
- Update OpenAPI and project documentation when contracts change.
- Do not claim production integrations without working evidence.
