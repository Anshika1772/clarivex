# CLARIVEX E2E Test Report

## Browser setup

- Frontend production preview: `http://127.0.0.1:4173`
- Backend: `http://127.0.0.1:8000`
- Browser validation performed through the integrated browser.

## Workflow results

| Workflow | Result | Notes |
|---|---|---|
| Landing page | Passed | Product content, navigation, and updated footer rendered |
| Dashboard | Passed | Live backend project data loaded and project count updated |
| Project creation form validation | Passed | Required name and minimum request length errors appeared |
| Project creation | Passed | Project was created and persisted |
| AI investigation | Blocked | `GEMINI_API_KEY` unavailable; API returned HTTP 503 |
| Client clarification | Blocked | Requires successful AI analysis |
| Re-analysis | Blocked | Requires successful AI analysis and clarification |
| Final brief generation | Blocked | Requires successful AI analysis and Gemini key |
| Brief retrieval | API-tested | Deterministic API persistence test passed |
| Project deletion | API-tested | Deterministic API test passed |

## Live execution evidence (23 December 2026)

- Backend server started successfully at `127.0.0.1:8000`.
- Real project creation succeeded through `POST /api/projects`.
- Project ID `3` was persisted with title `Live verification 2026-12-23` and status `created`.
- The project was retrieved through `GET /api/projects/3`.
- SQLite persistence was verified directly:
  - Project: `(3, 'Live verification 2026-12-23', 'created')`
  - Analysis history count: `0`
- Real `POST /api/analyze` returned HTTP 503 with `AI service is unavailable`.
- Real `POST /api/answers` returned HTTP 503 with `AI service is unavailable`.
- Real `POST /api/brief` returned HTTP 503 with `AI service is unavailable`.
- Real `GET /api/brief/3` returned HTTP 404 with `No project brief found`.
- A safe Gemini probe was blocked with `RuntimeError: AI service is not configured`.

No live AI response was fabricated or presented as successful.

## Browser observations

- The dashboard loaded live projects from the backend.
- Project creation persisted the project before AI analysis failed.
- The UI safely displayed `AI service is unavailable.` after the backend returned HTTP 503.
- The browser no longer displayed the internal `.env` path.
- The footer displayed the updated Gemini integration copy.

## Remaining E2E blockers

- Live Gemini integration is required to validate the full AI investigation workflow.
- Clarification, re-analysis, and final brief browser workflows cannot be considered verified without a valid key.
- Live AI analysis, agent outputs, clarification re-analysis, and brief generation are blocked by missing `GEMINI_API_KEY`.
- No external production database or production service was configured.
