# StreamSphere Deployment Guide

## Local Docker deployment

1. Install Docker Desktop.
2. Configure environment variables using `.env.example`.
3. Start services:

   docker compose up -d --build

4. Verify containers:

   docker compose ps

## Local service endpoints

- Web: http://localhost:3006
- API: http://localhost:4002
- API health: http://localhost:4002/health
- API readiness: http://localhost:4002/api/v1/health/ready
- Analytics: http://localhost:8011/health

## Environment variables

- DATABASE_URL
- REDIS_URL
- JWT_SECRET
- API_PORT
- WEB_ORIGIN
- NEXT_PUBLIC_API_URL
- ANALYTICS_URL

Never commit real credentials or production secrets.

## Production deployment checklist

- [ ] Cloud hosting for web, API and analytics
- [ ] Managed PostgreSQL and Redis
- [ ] HTTPS and domain names
- [ ] Object storage and CDN
- [ ] Automated backups and restore testing
- [ ] Monitoring, logging and alerts
- [ ] Production health and readiness verification

## Current verification

Local Docker deployment verified on 2026-12-22.
Production cloud deployment is not yet verified.
