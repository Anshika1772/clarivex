
from app.agents.requirement_analyst import analyze_requirements
from app.agents.intent_detective import detect_ambiguities
from app.agents.risk_analyst import analyze_risks
from app.agents.clarification_agent import generate_clarification_questions
from app.agents.validation_agent import validate_analysis

client_request = """
I need an e-commerce website with online payments.
It should have a powerful admin dashboard.
The website must be fast and secure.
"""

requirements = analyze_requirements(client_request)
ambiguities = detect_ambiguities(client_request)
risks = analyze_risks(requirements, ambiguities)

questions = generate_clarification_questions(
    requirements, ambiguities, risks
)

validation = validate_analysis(
    client_request,
    requirements,
    ambiguities,
    risks,
    questions
)

print("\n--- CLARIVEX VALIDATION REPORT ---")
print("Valid:", validation.is_valid)
print("Status:", validation.validation_status)

print("\nUnsupported Assumptions:")
for item in validation.unsupported_assumptions:
    print("-", item)

print("\nIssues:")
for item in validation.issues:
    print("-", item)
