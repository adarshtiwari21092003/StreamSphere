# StreamSphere - Incident Exercise Record

## Exercise details
- Incident ID: SS-DRILL-001
- Exercise type: Controlled tabletop simulation
- Scenario: Playback request rejected because a demo playback token has expired.
- Exercise date: 2026-12-21
- Production impact: None. No production service was interrupted.
- Data impact: None. No database records were changed.

## Detection
A simulated playback client reports that its short-lived playback token is expired.
The exercise uses the documented playback interruption runbook.

## Investigation
1. Identify the affected playback request and session using sanitized identifiers.
2. Check API health and database readiness independently.
3. Check token expiry and current subscription entitlement.
4. Do not reuse an expired token or bypass entitlement validation.

## Simulated root cause
The playback token reached its configured expiry time. This is an intentional
security boundary, not evidence of an API or storage outage.

## Mitigation and recovery
1. Re-check current subscription entitlement.
2. Request a fresh playback session through the authorized API flow.
3. Confirm API health and database readiness.
4. Confirm that the client handles the expired-token response safely.

## Evidence available
- API health endpoint returned status: ok.
- API readiness endpoint returned status: ready.
- Database readiness reported: connected.
- API automated tests: 10 passed.
- Analytics tests: 3 passed.

These checks verify service readiness and automated tests; they do not prove
that a real video stream or CDN delivery was restored.

## Follow-up actions
- Add dedicated automated coverage for expired playback tokens.
- Add session revocation and device-concurrency tests.
- Capture browser playback evidence when available.

## Exercise outcome
Tabletop walkthrough documented. No real outage was created.
Production incident recovery is not claimed.
