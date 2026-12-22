# CLARIVEX Bug Fix Log

## BUG-001: Latest analysis selected from the wrong array position

**Severity:** P1

**Reproduction**

- `GET /api/projects/{project_id}/analyses` returns analyses newest-first.
- Dashboard, clarification, and results pages selected `analyses[analyses.length - 1]`, which was the oldest analysis.

**Root cause**

- The frontend assumed oldest-first ordering while the backend explicitly ordered by `created_at.desc()`.

**Fix**

- Updated Dashboard, ClarifyAnswers, and InvestigationResults to select `analyses[0]`.
- Added backend test coverage confirming the endpoint returns newest-first.

**Verification**

- Backend test `test_project_analyses_are_latest_first` passed.
- Frontend production build passed.

## BUG-002: Missing Gemini configuration leaked an internal path

**Severity:** P1

**Reproduction**

- Submit a valid investigation without `GEMINI_API_KEY`.
- The backend returned HTTP 400 with the missing-key message and local `.env` path.
- The browser displayed the internal path to the user.

**Root cause**

- `get_llm()` raised `ValueError`, and API handlers classified all `ValueError` as invalid user input.

**Fix**

- `get_llm()` now raises `RuntimeError` when AI configuration is unavailable.
- Analysis, answer, and brief API handlers return HTTP 503 with `AI service is unavailable`.
- Added deterministic API tests for all three endpoints.

**Verification**

- `test_ai_service_unavailable_returns_503` passed.
- Browser submission displayed `AI service is unavailable.` without a local path.

## BUG-003: Footer claimed the application used demo data

**Severity:** P2

**Reproduction**

- Landing and dashboard footer stated: “Demo data only. No AI analysis is performed in this milestone.”
- The application now performs live backend/API integration.

**Root cause**

- Stale milestone copy remained after backend integration.

**Fix**

- Replaced the stale footer copy with “Agentic AI analysis powered by Gemini.”

**Verification**

- Browser landing page displayed the updated footer.
- Frontend production build passed.

## BUG-004: Final brief ignored saved clarification answers

**Severity:** P1

**Reproduction**

- Submit a clarification answer.
- Re-analysis correctly included the answer.
- Generate a final brief.
- Brief generation re-ran the original request only, so saved answers were omitted.

**Root cause**

- `POST /api/brief` queried only `Project.original_request` and did not include `ClientAnswer` records in the analysis context.

**Fix**

- `POST /api/brief` now loads all saved answers for the project in chronological order.
- The original request and each question/answer pair are combined into the analysis request.
- Added `test_brief_uses_saved_client_answers` regression coverage.

**Verification**

- Backend suite: 10 tests passed.
- Live project `4` brief generation used the saved Stripe/order-tracking answer.
- Live project `5` browser brief displayed the submitted cross-platform answer as a confirmed requirement.
- Browser refresh retrieved the saved brief.
