
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.analysis import router as analysis_router
from app.api.answers import router as answers_router
from app.api.brief import router as brief_router

app = FastAPI(
    title="CLARIVEX API",
    description="Agentic AI System for Project Requirement Investigation",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Project Analysis API
app.include_router(
    analysis_router,
    prefix="/api",
    tags=["Project Analysis"]
)
app.include_router(
    brief_router,
    prefix="/api",
    tags=["Project Brief"]
)

# Client Answers API
app.include_router(
    answers_router,
    prefix="/api",
    tags=["Client Answers"]
)


@app.get("/")
def home():
    return {
        "message": "CLARIVEX API is running!",
        "status": "online"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}
