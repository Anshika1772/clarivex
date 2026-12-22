from datetime import datetime, timezone

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.agents.missing_decision_agent import MissingDecision
from app.api import analysis, answers, brief
from app.database.database import Base, get_db
from app.database.models import Analysis, ClientAnswer, Project, ProjectBrief
from app.main import app
from app.schemas.agent_schemas import (
    Ambiguity,
    ClarificationQuestion,
    Requirement,
    Risk,
    ValidationResult,
)


def make_analysis_result():
    return {
        "requirements": [
            Requirement(
                requirement="Create an online store",
                source_text="Create an online store",
                category="functional",
                status="confirmed",
            )
        ],
        "ambiguities": [
            Ambiguity(
                phrase="fast",
                explanation="The expected response time is not specified.",
                possible_interpretations=["Under two seconds", "Under five seconds"],
                severity="medium",
            )
        ],
        "risks": [
            Risk(
                title="Performance target is unclear",
                description="A vague performance target may cause rework.",
                impact="medium",
                likelihood="medium",
                related_requirement="fast",
            )
        ],
        "clarification_questions": [
            ClarificationQuestion(
                question="What page-load target should the store meet?",
                reason="The performance target is unclear.",
                related_requirement="fast",
                priority="medium",
            )
        ],
        "missing_decisions": [
            MissingDecision(
                decision="Payment provider",
                explanation="The payment provider is not specified.",
                why_it_matters="It affects implementation and fees.",
                priority="high",
            )
        ],
        "validation": ValidationResult(
            is_valid=True,
            unsupported_assumptions=[],
            issues=[],
            validation_status="passed",
        ),
    }


def make_client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine,
    )
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    client = TestClient(app)
    return client, TestingSessionLocal


def create_project(client, title="Store", request="Create an online store"):
    response = client.post(
        "/api/projects",
        json={"title": title, "original_request": request},
    )
    assert response.status_code == 200
    return response.json()


def test_health_and_root_endpoints():
    client, _ = make_client()

    assert client.get("/").json() == {
        "message": "CLARIVEX API is running!",
        "status": "online",
    }
    assert client.get("/health").json() == {"status": "healthy"}


def test_project_crud_and_validation():
    client, _ = make_client()

    invalid = client.post(
        "/api/projects",
        json={"title": "", "original_request": "short"},
    )
    assert invalid.status_code == 422

    project = create_project(client)
    assert project["status"] == "created"

    assert client.get("/api/projects").json() == [project]
    assert client.get(f"/api/projects/{project['id']}").json() == project
    assert client.get(f"/api/projects/{project['id']}/analyses").json() == []
    assert client.get("/api/projects/999").status_code == 404
    assert client.get("/api/projects/999/analyses").status_code == 404

    deleted = client.delete(f"/api/projects/{project['id']}")
    assert deleted.status_code == 200
    assert client.get(f"/api/projects/{project['id']}").status_code == 404


def test_project_analyses_are_latest_first():
    client, SessionLocal = make_client()
    project = create_project(client)
    db = SessionLocal()
    db.add_all(
        [
            Analysis(
                project_id=project["id"],
                result={"version": "older"},
                created_at=datetime(2026, 1, 1, tzinfo=timezone.utc),
            ),
            Analysis(
                project_id=project["id"],
                result={"version": "newer"},
                created_at=datetime(2026, 1, 2, tzinfo=timezone.utc),
            ),
        ]
    )
    db.commit()
    db.close()

    response = client.get(f"/api/projects/{project['id']}/analyses")

    assert response.status_code == 200
    assert [item["result"]["version"] for item in response.json()] == [
        "newer",
        "older",
    ]


def test_analyze_persists_analysis_and_updates_status(monkeypatch):
    client, SessionLocal = make_client()
    project = create_project(client)
    monkeypatch.setattr(
        analysis,
        "run_clarivex_analysis",
        lambda request: make_analysis_result(),
    )

    response = client.post(
        "/api/analyze",
        json={
            "project_id": project["id"],
            "original_request": project["original_request"],
        },
    )

    assert response.status_code == 200
    assert response.json()["requirements"][0]["status"] == "confirmed"

    db = SessionLocal()
    saved_project = db.query(Project).filter(Project.id == project["id"]).one()
    saved_analysis = db.query(Analysis).filter(
        Analysis.project_id == project["id"]
    ).one()
    assert saved_project.status == "analyzed"
    assert saved_analysis.result["requirements"][0]["requirement"] == (
        "Create an online store"
    )
    db.close()


def test_analyze_rejects_mismatched_request():
    client, _ = make_client()
    project = create_project(client)

    response = client.post(
        "/api/analyze",
        json={
            "project_id": project["id"],
            "original_request": "A different request",
        },
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "Project request does not match the provided project ID."
    )


def test_ai_service_unavailable_returns_503(monkeypatch):
    client, _ = make_client()
    project = create_project(client)

    def unavailable(request):
        raise RuntimeError("AI service is not configured.")

    monkeypatch.setattr(analysis, "run_clarivex_analysis", unavailable)
    monkeypatch.setattr(answers, "run_clarivex_analysis", unavailable)
    monkeypatch.setattr(brief, "run_clarivex_analysis", unavailable)

    analyze = client.post(
        "/api/analyze",
        json={
            "project_id": project["id"],
            "original_request": project["original_request"],
        },
    )
    answer = client.post(
        "/api/answers",
        json={
            "project_id": project["id"],
            "original_request": project["original_request"],
            "question": "Which payment provider should be used?",
            "answer": "Use Stripe.",
        },
    )
    brief_response = client.post(
        "/api/brief",
        json={"project_id": project["id"]},
    )

    assert analyze.status_code == 503
    assert answer.status_code == 503
    assert brief_response.status_code == 503
    assert analyze.json()["detail"] == "AI service is unavailable."


def test_answers_persist_answer_and_analysis(monkeypatch):
    client, SessionLocal = make_client()
    project = create_project(client)
    monkeypatch.setattr(
        answers,
        "run_clarivex_analysis",
        lambda request: make_analysis_result(),
    )

    response = client.post(
        "/api/answers",
        json={
            "project_id": project["id"],
            "original_request": project["original_request"],
            "question": "Which payment provider should be used?",
            "answer": "Use Stripe.",
        },
    )

    assert response.status_code == 200
    assert response.json()["project_id"] == project["id"]

    db = SessionLocal()
    saved_answer = db.query(ClientAnswer).filter(
        ClientAnswer.project_id == project["id"]
    ).one()
    saved_analysis = db.query(Analysis).filter(
        Analysis.project_id == project["id"]
    ).one()
    assert saved_answer.answer == "Use Stripe."
    assert saved_analysis.result["validation"]["is_valid"] is True
    db.close()


def test_brief_create_and_retrieve(monkeypatch):
    client, SessionLocal = make_client()
    project = create_project(client)
    monkeypatch.setattr(
        brief,
        "run_clarivex_analysis",
        lambda request: make_analysis_result(),
    )

    create_response = client.post(
        "/api/brief",
        json={"project_id": project["id"]},
    )

    assert create_response.status_code == 200
    created = create_response.json()
    assert created["project_id"] == project["id"]
    assert created["project_brief"]["confirmed_requirements"]

    get_response = client.get(f"/api/brief/{project['id']}")
    assert get_response.status_code == 200
    assert get_response.json()["project_brief"] == created["project_brief"]

    db = SessionLocal()
    saved = db.query(ProjectBrief).filter(
        ProjectBrief.project_id == project["id"]
    ).one()
    assert saved.content == created["project_brief"]
    db.close()


def test_brief_uses_saved_client_answers(monkeypatch):
    client, SessionLocal = make_client()
    project = create_project(client)
    db = SessionLocal()
    db.add(
        ClientAnswer(
            project_id=project["id"],
            question="Which payment provider should be used?",
            answer="Use Stripe.",
        )
    )
    db.commit()
    db.close()

    captured_requests = []

    def capture_analysis(request):
        captured_requests.append(request)
        return make_analysis_result()

    monkeypatch.setattr(brief, "run_clarivex_analysis", capture_analysis)

    response = client.post(
        "/api/brief",
        json={"project_id": project["id"]},
    )

    assert response.status_code == 200
    assert len(captured_requests) == 1
    assert project["original_request"] in captured_requests[0]
    assert "Which payment provider should be used?" in captured_requests[0]
    assert "Use Stripe." in captured_requests[0]


def test_missing_brief_returns_404():
    client, _ = make_client()
    project = create_project(client)

    assert client.get(f"/api/brief/{project['id']}").status_code == 404
    assert client.get("/api/brief/999").status_code == 404
