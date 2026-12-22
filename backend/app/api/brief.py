
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.orchestrator.graph import run_clarivex_analysis
from app.services.brief_generator import generate_project_brief
from app.database.database import get_db
from app.database.models import Project, ProjectBrief

router = APIRouter()


class BriefRequest(BaseModel):
    project_id: int = Field(gt=0)


@router.post("/brief")
def create_project_brief(
    request: BriefRequest,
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

        result = run_clarivex_analysis(
            project.original_request
        )

        brief = generate_project_brief(
            project.original_request,
            result
        )

        saved_brief = ProjectBrief(
            project_id=project.id,
            content=brief
        )

        db.add(saved_brief)
        project.status = "brief_generated"

        db.commit()
        db.refresh(saved_brief)

        return {
            "message": "Project brief generated and saved successfully.",
            "project_id": project.id,
            "brief_id": saved_brief.id,
            "project_brief": brief
        }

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
        print("CLARIVEX BRIEF ERROR:", error)

        raise HTTPException(
            status_code=500,
            detail="Project brief generation failed."
        )


@router.get("/brief/{project_id}")
def get_project_brief(
    project_id: int,
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found."
        )

    brief = db.query(ProjectBrief).filter(
        ProjectBrief.project_id == project_id
    ).order_by(
        ProjectBrief.created_at.desc()
    ).first()

    if not brief:
        raise HTTPException(
            status_code=404,
            detail="No project brief found."
        )

    return {
        "project_id": project_id,
        "brief_id": brief.id,
        "project_brief": brief.content,
        "created_at": brief.created_at
    }
