
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.models import Project, Analysis
from app.schemas.project_schemas import ProjectCreate, ProjectResponse

router = APIRouter()


# Create a new project
@router.post("/projects", response_model=ProjectResponse)
def create_project(
    request: ProjectCreate,
    db: Session = Depends(get_db)
):
    project = Project(
        title=request.title,
        original_request=request.original_request,
        status="created"
    )

    db.add(project)
    db.commit()
    db.refresh(project)

    return project


# Get all projects
@router.get("/projects", response_model=list[ProjectResponse])
def get_projects(db: Session = Depends(get_db)):
    return db.query(Project).order_by(
        Project.created_at.desc()
    ).all()


# Get a single project
@router.get("/projects/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: int,
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return project


# Get all analyses of a project
@router.get("/projects/{project_id}/analyses")
def get_project_analyses(
    project_id: int,
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    analyses = db.query(Analysis).filter(
        Analysis.project_id == project_id
    ).order_by(
        Analysis.created_at.desc()
    ).all()

    return [
        {
            "id": analysis.id,
            "project_id": analysis.project_id,
            "result": analysis.result,
            "created_at": analysis.created_at
        }
        for analysis in analyses
    ]


# Delete a project
@router.delete("/projects/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    db.delete(project)
    db.commit()

    return {
        "message": "Project deleted successfully"
    }
