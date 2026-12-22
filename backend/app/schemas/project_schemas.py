
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime


class ProjectCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    original_request: str = Field(min_length=10)


class ProjectResponse(BaseModel):
    id: int
    title: str
    original_request: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
