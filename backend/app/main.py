from fastapi import FastAPI

app = FastAPI(
    title="CLARIVEX API",
    description="Agentic AI System for Requirement Intelligence",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "message": "Welcome to CLARIVEX API",
        "status": "running"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}
