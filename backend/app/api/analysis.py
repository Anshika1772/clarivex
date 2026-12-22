
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.orchestrator.graph import run_clarivex_analysis
from app.database.database import get_db
from app.database.models import Project, Analysis

router = APIRouter()


class AnalysisRequest(BaseModel):
    project_id: int = Field(
        gt=0,
        description="Existing project ID"
    )
    original_request: str = Field(
        min_length=10,
        description="Original client project request"
    )


@router.post("/analyze")
def analyze_project(
    request: AnalysisRequest,
    db: Session = Depends(get_db)
):
    try:
        project = db.query(Project).filter(
            Project.id == request.project_id
        ).first()

        if not project:
            raise HTTPException(
                status_code=404,
                detail="Project not found."
            )

        if project.original_request != request.original_request:
            raise HTTPException(
                status_code=400,
                detail="Project request does not match the provided project ID."
            )

        result = run_clarivex_analysis(
            request.original_request
        )

        response = {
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

        analysis = Analysis(
            project_id=project.id,
            result=response
        )

        db.add(analysis)
        project.status = "analyzed"
        db.commit()

        return response

    except HTTPException:
        db.rollback()
        raise

    except ValueError as error:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except RuntimeError:
        db.rollback()
        raise HTTPException(
            status_code=503,
            detail="AI service is unavailable."
        )

    except Exception as error:
        db.rollback()
        print("CLARIVEX ERROR:", error)

        raise HTTPException(
            status_code=500,
            detail="CLARIVEX analysis failed."
        )
