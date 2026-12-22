
from typing import Literal

from pydantic import BaseModel, Field

from app.services.llm_service import get_llm


class MissingDecision(BaseModel):
    decision: str
    explanation: str
    why_it_matters: str
    priority: Literal["low", "medium", "high"]


class MissingDecisionExtraction(BaseModel):
    missing_decisions: list[MissingDecision] = Field(
        default_factory=list
    )


def detect_missing_decisions(original_request: str):
    if not original_request or not original_request.strip():
        raise ValueError("Original client request cannot be empty.")

    llm = get_llm()

    structured_llm = llm.with_structured_output(
        MissingDecisionExtraction
    )

    prompt = f"""
You are the Missing Decisions Agent of CLARIVEX.

Your job is to identify important project decisions
that the client has NOT specified in the original request.

ORIGINAL CLIENT REQUEST:
{original_request}

STRICT RULES:
1. Identify important decisions that are genuinely missing.
2. Do not repeat information already specified by the client.
3. Do not invent requirements or assume client preferences.
4. Focus on decisions that could affect project scope,
   cost, functionality, security or delivery.
5. Explain why each decision needs clarification.
6. Assign priority as low, medium, or high.
7. Keep the list relevant and avoid unnecessary suggestions.
8. Return an empty list if no important decisions are missing.

Examples for an e-commerce project:
- Product return and refund policy.
- Guest checkout availability.
- Order tracking requirements.
- Inventory management expectations.

These are examples, NOT mandatory decisions.
Only include them when genuinely missing.

Return structured missing decisions.
"""

    result = structured_llm.invoke(prompt)

    return result.missing_decisions
