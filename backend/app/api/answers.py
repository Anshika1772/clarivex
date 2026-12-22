
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.orchestrator.graph import run_clarivex_analysis
from app.database.database import get_db
from app.database.models import Project, Analysis, ClientAnswer

router = APIRouter()


class ClientAnswerRequest(BaseModel):
    project_id: int = Field(
        gt=0,
        description="Existing project ID"
    )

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
def submit_client_answer(
    request: ClientAnswerRequest,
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

        updated_analysis = {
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

        client_answer = ClientAnswer(
            project_id=project.id,
            question=request.question,
            answer=request.answer
        )

        analysis = Analysis(
            project_id=project.id,
            result=updated_analysis
        )

        db.add(client_answer)
        db.add(analysis)

        project.status = "analyzed"

        db.commit()

        return {
            "message": "Client answer saved and analysis updated.",
            "project_id": project.id,
            "updated_analysis": updated_analysis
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
        print("CLARIVEX ANSWER ERROR:", error)

        raise HTTPException(
            status_code=500,
            detail="Client answer processing failed."
        )
