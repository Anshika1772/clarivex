
from pydantic import BaseModel, Field

from app.schemas.agent_schemas import Requirement
from app.services.llm_service import get_llm


class RequirementExtraction(BaseModel):
    requirements: list[Requirement] = Field(default_factory=list)


def analyze_requirements(original_request: str) -> list[Requirement]:
    """
    Extracts explicitly stated requirements from the client's request.
    Does not invent or assume features.
    """

    if not original_request or not original_request.strip():
        raise ValueError("Original client request cannot be empty.")

    llm = get_llm()

    structured_llm = llm.with_structured_output(
        RequirementExtraction
    )

    prompt = f"""
You are the Requirement Analyst agent of CLARIVEX.

Your task is to extract requirements from the client's original
project request.

STRICT RULES:

1. Extract only requirements explicitly stated by the client.
2. Never invent features or add assumptions.
3. Preserve the exact supporting phrase in source_text.
4. Use status "confirmed" when the requirement is clearly stated.
5. Use status "unclear" when the requirement is stated vaguely.
6. Do not create missing requirements. Other agents will investigate
   missing decisions separately.
7. Keep each requirement clear and concise.
8. If no requirement is explicitly stated, return an empty list.

For category, use an appropriate label such as:
functional, technical, design, security, payment, or general.

CLIENT'S ORIGINAL REQUEST:
{original_request}
"""

    result = structured_llm.invoke(prompt)

    return result.requirements
