
from typing import TypedDict

from langgraph.graph import StateGraph, START, END

from app.schemas.agent_schemas import (
    Requirement,
    Ambiguity,
    Risk,
    ClarificationQuestion,
    ValidationResult
)

from app.agents.requirement_analyst import analyze_requirements
from app.agents.intent_detective import detect_ambiguities
from app.agents.risk_analyst import analyze_risks
from app.agents.clarification_agent import generate_clarification_questions
from app.agents.validation_agent import validate_analysis
from app.agents.missing_decision_agent import detect_missing_decisions


# Shared state passed between agents
class ClarivexState(TypedDict, total=False):
    original_request: str
    requirements: list[Requirement]
    ambiguities: list[Ambiguity]
    risks: list[Risk]
    clarification_questions: list[ClarificationQuestion]
    missing_decisions: list
    validation: ValidationResult


# Agent 1: Requirement Analyst
def requirement_node(state: ClarivexState):
    return {
        "requirements": analyze_requirements(
            state["original_request"]
        )
    }


# Agent 2: Intent Detective
def intent_node(state: ClarivexState):
    return {
        "ambiguities": detect_ambiguities(
            state["original_request"]
        )
    }


# Agent 3: Risk Analyst
def risk_node(state: ClarivexState):
    return {
        "risks": analyze_risks(
            state["requirements"],
            state["ambiguities"]
        )
    }


# Agent 4: Clarification Agent
def clarification_node(state: ClarivexState):
    return {
        "clarification_questions": generate_clarification_questions(
            state["requirements"],
            state["ambiguities"],
            state["risks"]
        )
    }


# Agent 5: Missing Decisions Agent
def missing_decision_node(state: ClarivexState):
    return {
        "missing_decisions": detect_missing_decisions(
            state["original_request"]
        )
    }


# Agent 6: Validation Agent
def validation_node(state: ClarivexState):
    return {
        "validation": validate_analysis(
            state["original_request"],
            state["requirements"],
            state["ambiguities"],
            state["risks"],
            state["clarification_questions"]
        )
    }


# Build LangGraph workflow
workflow = StateGraph(ClarivexState)

workflow.add_node("requirement_analyst", requirement_node)
workflow.add_node("intent_detective", intent_node)
workflow.add_node("risk_analyst", risk_node)
workflow.add_node("clarification_agent", clarification_node)
workflow.add_node("missing_decision_agent", missing_decision_node)
workflow.add_node("validation_agent", validation_node)


# Connect agents in execution order
workflow.add_edge(START, "requirement_analyst")

workflow.add_edge(
    "requirement_analyst",
    "intent_detective"
)

workflow.add_edge(
    "intent_detective",
    "risk_analyst"
)

workflow.add_edge(
    "risk_analyst",
    "clarification_agent"
)

workflow.add_edge(
    "clarification_agent",
    "missing_decision_agent"
)

workflow.add_edge(
    "missing_decision_agent",
    "validation_agent"
)

workflow.add_edge("validation_agent", END)


# Compile workflow
clarivex_graph = workflow.compile()


# Main analysis function
def run_clarivex_analysis(original_request: str):

    if not original_request or not original_request.strip():
        raise ValueError("Client request cannot be empty.")

    return clarivex_graph.invoke({
        "original_request": original_request.strip()
    })
