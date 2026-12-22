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

## Browser observations

- The dashboard loaded live projects from the backend.
- Project creation persisted the project before AI analysis failed.
- The UI safely displayed `AI service is unavailable.` after the backend returned HTTP 503.
- The browser no longer displayed the internal `.env` path.
- The footer displayed the updated Gemini integration copy.

## Remaining E2E blockers

- Live Gemini integration is required to validate the full AI investigation workflow.
- Clarification, re-analysis, and final brief browser workflows cannot be considered verified without a valid key.
- No external production database or production service was configured.
