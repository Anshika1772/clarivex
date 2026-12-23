
from pydantic import BaseModel, Field

from app.schemas.agent_schemas import Ambiguity
from app.services.llm_service import get_llm


class AmbiguityExtraction(BaseModel):
    ambiguities: list[Ambiguity] = Field(default_factory=list)


def detect_ambiguities(original_request: str) -> list[Ambiguity]:
    if not original_request or not original_request.strip():
        raise ValueError("Original client request cannot be empty.")

    llm = get_llm()

    structured_llm = llm.with_structured_output(
        AmbiguityExtraction
    )

    prompt = f"""
You are the Intent Detective agent of CLARIVEX.

Analyze the client's original project request and identify
ambiguous or vague statements.

STRICT RULES:

1. Identify phrases whose meaning is not sufficiently specific.
2. Preserve the exact phrase from the original request.
3. Explain why each phrase is ambiguous.
4. Give realistic possible interpretations.
5. Assign severity: low, medium, or high.
6. Do not invent requirements.
7. Do not mark clear and specific statements as ambiguous.
8. Return an empty list if no ambiguity exists.

CLIENT REQUEST:
{original_request}

Return only structured ambiguity results.
"""

    result = structured_llm.invoke(prompt)

    return result.ambiguities
