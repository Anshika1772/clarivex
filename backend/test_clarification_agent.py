
from app.agents.requirement_analyst import analyze_requirements
from app.agents.intent_detective import detect_ambiguities
from app.agents.risk_analyst import analyze_risks
from app.agents.clarification_agent import (
    generate_clarification_questions
)

client_request = """
I need an e-commerce website with online payments.
It should have a powerful admin dashboard.
The website must be fast and secure.
"""

requirements = analyze_requirements(client_request)
ambiguities = detect_ambiguities(client_request)
risks = analyze_risks(requirements, ambiguities)

questions = generate_clarification_questions(
    requirements,
    ambiguities,
    risks
)

for index, item in enumerate(questions, start=1):
    print(f"\nQuestion {index}")
    print("Question:", item.question)
    print("Reason:", item.reason)
    print("Related requirement:", item.related_requirement)
    print("Priority:", item.priority)
