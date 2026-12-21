# Git Workflow Evidence

## Repository workflow
- Primary integration branch: `main`
- CI workflow: `.github/workflows/ci.yml`
- CI provider: GitHub Actions
- Latest verified CI commit: `0ed6567`
- Latest verified CI result: Green (2026-12-22)

## Repository hygiene
The root `.gitignore` excludes dependency folders, build output,
environment files, Python caches, test caches and coverage output.

## Recommended contribution process
Use feature branches and pull requests for future changes.
Run relevant tests and inspect `git diff --check` before committing.

## Evidence limitations
Branch protection, mandatory pull-request reviews and signed commits
have not been independently verified.
