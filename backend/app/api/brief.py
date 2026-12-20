
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.orchestrator.graph import run_clarivex_analysis
from app.services.brief_generator import generate_project_brief

router = APIRouter()


class BriefRequest(BaseModel):
    original_request: str = Field(
        min_length=10,
        description="Original client project request"
    )


@router.post("/brief")
def create_project_brief(request: BriefRequest):

    try:
        # Run all six CLARIVEX agents
        result = run_clarivex_analysis(
            request.original_request
        )

        # Generate structured project brief
        brief = generate_project_brief(
            request.original_request,
            result
        )

        return {
            "message": "Project brief generated successfully.",
            "project_brief": brief
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("CLARIVEX BRIEF ERROR:", error)

        raise HTTPException(
            status_code=500,
            detail="Project brief generation failed."
        )
