# CLARIVEX API Test Report

## Test setup

- FastAPI `TestClient`
- Isolated in-memory SQLite database
- Dependency override for `get_db`
- Deterministic mocked analysis results for API persistence tests
- No live Gemini calls were used in automated API tests

## Results

- Total automated API tests: 9
- Passed: 9
- Failed: 0
- Skipped: 0

## Endpoint results

| Endpoint | Cases exercised | Result |
|---|---|---|
| `GET /` | Running response | Passed |
| `GET /health` | Healthy response | Passed |
| `POST /api/projects` | Valid create, invalid create | Passed |
| `GET /api/projects` | Project list | Passed |
| `GET /api/projects/{id}` | Existing and missing project | Passed |
| `GET /api/projects/{id}/analyses` | Empty list, newest-first ordering, missing project | Passed |
| `DELETE /api/projects/{id}` | Existing and missing project | Passed |
| `POST /api/analyze` | Valid persistence, mismatched request, unavailable AI | Passed |
| `POST /api/answers` | Valid persistence, unavailable AI | Passed |
| `POST /api/brief` | Create persistence, unavailable AI | Passed |
| `GET /api/brief/{id}` | Existing, missing, and missing project | Passed |

## Schema and persistence checks

- Project creation validates title and request length.
- Project status changes from `created` to `analyzed`.
- Analysis records persist under the correct project.
- Client answers and updated analyses persist together.
- Generated briefs persist and are returned unchanged.
- Project deletion removes the project.
- Missing project IDs return HTTP 404.
- AI configuration failure returns HTTP 503 with a safe public message.

## Live AI limitation

Live Gemini calls were not executed because `GEMINI_API_KEY` was unavailable. The test suite explicitly distinguishes mocked deterministic integration tests from live AI integration.
