
from app.schemas.agent_schemas import (
    Requirement,
    Ambiguity,
    Risk,
    ClarificationQuestion,
    ValidationResult
)
from app.services.llm_service import get_llm


def validate_analysis(
    original_request: str,
    requirements: list[Requirement],
    ambiguities: list[Ambiguity],
    risks: list[Risk],
    questions: list[ClarificationQuestion]
) -> ValidationResult:

    if not original_request or not original_request.strip():
        raise ValueError("Original client request cannot be empty.")

    llm = get_llm()

    structured_llm = llm.with_structured_output(
        ValidationResult
    )

    prompt = f"""
You are the Validation Agent of CLARIVEX.
You act as an Assumption Firewall.

ORIGINAL CLIENT REQUEST:
{original_request}

EXTRACTED REQUIREMENTS:
{[item.model_dump() for item in requirements]}

DETECTED AMBIGUITIES:
{[item.model_dump() for item in ambiguities]}

IDENTIFIED RISKS:
{[item.model_dump() for item in risks]}

CLARIFICATION QUESTIONS:
{[item.model_dump() for item in questions]}

VALIDATION RULES:

1. Check whether each confirmed requirement is explicitly
   supported by the original request.
2. Check whether requirement source_text exists in the
   original request.
3. Detect invented features and unsupported assumptions.
4. Check whether ambiguities refer to actual vague phrases.
5. Check whether risks are logically related to requirements.
6. Check whether clarification questions resolve actual
   missing or unclear decisions.
7. Never treat an AI suggestion as a confirmed client decision.
8. Do not mark an analysis as passed if critical assumptions
   are unsupported.

STATUS RULES:

- passed: No significant validation issues.
- needs_review: Some issues need human review.
- failed: Critical unsupported assumptions or serious
  consistency problems exist.

Return a structured validation result.
"""

    result = structured_llm.invoke(prompt)

    return result
