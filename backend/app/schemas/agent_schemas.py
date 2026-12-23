
from typing import Literal
from pydantic import BaseModel, Field


# 1. Requirement Analyst
class Requirement(BaseModel):
    requirement: str
    source_text: str
    category: str
    status: Literal["confirmed", "unclear", "missing"]


# 2. Intent Detective
class Ambiguity(BaseModel):
    phrase: str
    explanation: str
    possible_interpretations: list[str]
    severity: Literal["low", "medium", "high"]


# 3. Risk Analyst
class Risk(BaseModel):
    title: str
    description: str
    impact: Literal["low", "medium", "high"]
    likelihood: Literal["low", "medium", "high"]
    related_requirement: str


# 4. Clarification Agent
class ClarificationQuestion(BaseModel):
    question: str
    reason: str
    related_requirement: str
    priority: Literal["low", "medium", "high"]


# 5. Dependency Analysis
class Dependency(BaseModel):
    source: str
    target: str
    explanation: str


# 6. Validation Agent
class ValidationResult(BaseModel):
    is_valid: bool
    unsupported_assumptions: list[str] = Field(default_factory=list)
    issues: list[str] = Field(default_factory=list)
    validation_status: Literal["passed", "needs_review", "failed"]


# Combined output from all agents
class AgentAnalysisResult(BaseModel):
    requirements: list[Requirement] = Field(default_factory=list)
    ambiguities: list[Ambiguity] = Field(default_factory=list)
    risks: list[Risk] = Field(default_factory=list)
    clarification_questions: list[ClarificationQuestion] = Field(default_factory=list)
    dependencies: list[Dependency] = Field(default_factory=list)
    validation: ValidationResult
