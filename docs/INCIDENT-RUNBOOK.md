# Incident Runbook — StreamSphere

## 1. Failed transcoding job
1. Record job ID, media asset ID, attempt count, and sanitized error.
2. Confirm source asset exists and is readable.
3. Check worker health, disk capacity, and supported codec.
4. Retry only after correcting the cause; use an idempotency key to avoid duplicate renditions.
5. Verify output metadata and playback before marking READY.

## 2. Playback interruption
1. Capture request ID, session ID, token expiry, and sanitized client error.
2. Check API, origin/CDN, and storage health separately.
3. Re-authorize against current subscription state; do not trust a previously copied URL indefinitely.
4. Issue a fresh short-lived session after entitlement succeeds.

## 3. Entitlement mismatch
1. Compare subscription status and expiry in the database.
2. Inspect webhook/event idempotency record.
3. Correct state transactionally and add a regression test.
4. Never bypass entitlement checks to restore service.

## 4. High API/CDN latency
1. Compare API p95, database query latency, cache hit rate, and CDN origin latency.
2. Identify the slow dependency before scaling.
3. Apply bounded timeouts and safe retries for idempotent requests only.
4. Record before/after metrics.

## 5. Media storage outage
1. Confirm provider status and credentials without printing secrets.
2. Stop destructive cleanup and pause new processing jobs.
3. Serve only verified cached renditions if policy permits.
4. Restore access, reconcile pending jobs, and verify object checksums.

## Recovery evidence template
- Incident ID / UTC timestamps:
- User impact:
- Detection signal:
- Root cause:
- Mitigation:
- Recovery validation:
- Regression test / prevention:
