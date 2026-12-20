
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.orchestrator.graph import run_clarivex_analysis

router = APIRouter()


class AnalysisRequest(BaseModel):
    original_request: str = Field(
        min_length=10,
        description="Original client project request"
    )


@router.post("/analyze")
def analyze_project(request: AnalysisRequest):

    try:
        result = run_clarivex_analysis(
            request.original_request
        )

        return {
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

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("CLARIVEX ERROR:", error)

        raise HTTPException(
            status_code=500,
            detail="CLARIVEX analysis failed."
        )
