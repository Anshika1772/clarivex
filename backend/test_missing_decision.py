from app.agents.missing_decision_agent import (
    detect_missing_decisions
)

client_request = """
I need an e-commerce website with online payments.
It should have a powerful admin dashboard.
The website must be fast and secure.
"""

results = detect_missing_decisions(client_request)

print("\n===== CLARIVEX MISSING DECISIONS =====")

for index, item in enumerate(results, start=1):
    print(f"\nDecision {index}")
    print("Decision:", item.decision)
    print("Explanation:", item.explanation)
    print("Why it matters:", item.why_it_matters)
    print("Priority:", item.priority)

print("\n===== ANALYSIS COMPLETED =====")