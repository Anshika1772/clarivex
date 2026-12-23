
from pydantic import BaseModel, Field

from app.schemas.agent_schemas import Requirement, Ambiguity, Risk
from app.services.llm_service import get_llm


class RiskExtraction(BaseModel):
    risks: list[Risk] = Field(default_factory=list)


def analyze_risks(
    requirements: list[Requirement],
    ambiguities: list[Ambiguity]
) -> list[Risk]:

    if not requirements and not ambiguities:
        return []

    llm = get_llm()

    structured_llm = llm.with_structured_output(RiskExtraction)

    requirement_data = [
        item.model_dump() for item in requirements
    ]

    ambiguity_data = [
        item.model_dump() for item in ambiguities
    ]

    prompt = f"""
You are the Risk Analyst agent of CLARIVEX.

Analyze the supplied requirements and ambiguities to identify
potential project risks.

STRICT RULES:

1. Identify realistic risks arising from missing or unclear decisions.
2. Explain the possible impact on the project.
3. Assign impact and likelihood as low, medium, or high.
4. Link each risk to a relevant requirement.
5. Do not present predictions as guaranteed outcomes.
6. Do not invent confirmed client decisions.
7. Avoid duplicate risks.
8. Return an empty list if no meaningful risk exists.
9. If a risk relates to an ambiguity rather than a requirement,
   clearly identify that relationship in related_requirement.
10. Do not invent a requirement just to associate a risk.

REQUIREMENTS:
{requirement_data}

AMBIGUITIES:
{ambiguity_data}

Return structured risk results.
"""

    result = structured_llm.invoke(prompt)

    return result.risks
