
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.analysis import router as analysis_router
from app.api.answers import router as answers_router
from app.api.brief import router as brief_router
from app.api.projects import router as projects_router

from app.database.database import engine, Base
from app.database import models


# Create database tables
Base.metadata.create_all(bind=engine)


# Initialize FastAPI
app = FastAPI(
    title="CLARIVEX API",
    description="Agentic AI System for Project Requirement Investigation",
    version="1.0.0"
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API Routers
app.include_router(
    analysis_router,
    prefix="/api",
    tags=["Project Analysis"]
)

app.include_router(
    answers_router,
    prefix="/api",
    tags=["Client Answers"]
)

app.include_router(
    brief_router,
    prefix="/api",
    tags=["Project Brief"]
)

app.include_router(
    projects_router,
    prefix="/api",
    tags=["Projects"]
)


# Root Endpoint
@app.get("/")
def home():
    return {
        "message": "CLARIVEX API is running!",
        "status": "online"
    }


# Health Check
@app.get("/health")
def health_check():
    return {"status": "healthy"}
