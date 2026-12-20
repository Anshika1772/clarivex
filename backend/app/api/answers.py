
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.orchestrator.graph import run_clarivex_analysis

router = APIRouter()


class ClientAnswerRequest(BaseModel):
    original_request: str = Field(
        min_length=10,
        description="Original client project request"
    )

    question: str = Field(
        min_length=3,
        description="Clarification question asked to the client"
    )

    answer: str = Field(
        min_length=1,
        description="Answer provided by the client"
    )


@router.post("/answers")
def submit_client_answer(request: ClientAnswerRequest):

    try:
        # Combine original request with client's clarification
        updated_request = f"""
ORIGINAL CLIENT REQUEST:
{request.original_request}

CLIENT CLARIFICATION:
Question: {request.question}

Client's Answer:
{request.answer}
"""

        # Re-run all AI agents with updated information
        result = run_clarivex_analysis(updated_request)

        return {
            "message": "Client answer received and analysis updated.",

            "updated_analysis": {
                "requirements": [
                    item.model_dump()
                    for item in result["requirements"]
                ],

                "ambiguities": [
                    item.model_dump()
                    for item in result["ambiguities"]
                ],

                "risks": [
                    item.model_dump()
                    for item in result["risks"]
                ],

                "clarification_questions": [
                    item.model_dump()
                    for item in result["clarification_questions"]
                ],

                "missing_decisions": [
                    item.model_dump()
                    for item in result["missing_decisions"]
                ],

                "validation": result["validation"].model_dump()
            }
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("CLARIVEX ANSWER ERROR:", error)

        raise HTTPException(
            status_code=500,
            detail="Client answer processing failed."
        )
