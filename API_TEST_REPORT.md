# CLARIVEX API Test Report

## Test setup

- FastAPI `TestClient`
- Isolated in-memory SQLite database
- Dependency override for `get_db`
- Deterministic mocked analysis results for API persistence tests
- Real Gemini calls were used separately for live integration verification

## Results

- Total automated API tests: 10
- Passed: 10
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
- Saved clarification answers are included in final brief analysis context.

## Live API and Gemini results

- Safe live Gemini request: passed.
- `POST /api/analyze` for project `4`: real response with 4 requirements, 2 ambiguities, 5 missing decisions, 2 risks, 2 questions, passed validation.
- `POST /api/answers` for project `4`: real re-analysis with 4 requirements, 0 ambiguities, 3 missing decisions, 0 risks, 0 questions, passed validation.
- `POST /api/brief` for project `4`: real brief saved and retrieved.
- `POST /api/analyze` for project `5`: real response and one analysis record.
- `POST /api/analyze` for project `6`: real response and browser workflow success.
- Project isolation: project `4` retained 2 analysis records and project `5` retained 1.
