
from pydantic import BaseModel, Field

from app.schemas.agent_schemas import (
    Requirement,
    Ambiguity,
    Risk,
    ClarificationQuestion
)
from app.services.llm_service import get_llm


class ClarificationExtraction(BaseModel):
    clarification_questions: list[ClarificationQuestion] = Field(
        default_factory=list
    )


def generate_clarification_questions(
    requirements: list[Requirement],
    ambiguities: list[Ambiguity],
    risks: list[Risk]
) -> list[ClarificationQuestion]:

    if not ambiguities and not risks:
        return []

    llm = get_llm()

    structured_llm = llm.with_structured_output(
        ClarificationExtraction
    )

    prompt = f"""
You are the Clarification Agent of CLARIVEX.

Your task is to generate questions that a freelancer or software
agency should ask the client before starting development.

REQUIREMENTS:
{[item.model_dump() for item in requirements]}

AMBIGUITIES:
{[item.model_dump() for item in ambiguities]}

RISKS:
{[item.model_dump() for item in risks]}

STRICT RULES:

1. Generate specific, professional questions.
2. Each question must resolve an actual ambiguity or risk.
3. Avoid generic questions.
4. Do not assume the client's answer.
5. Mention why the question matters.
6. Link each question to a related requirement or ambiguity.
7. Assign priority: low, medium, or high.
8. Avoid duplicate questions.
9. Prioritize high-impact decisions.
10. Questions must be understandable to non-technical clients.
11. Do not invent requirements to create questions.

Return structured clarification questions.
"""

    result = structured_llm.invoke(prompt)

    return result.clarification_questions
