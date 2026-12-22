
from app.orchestrator.graph import run_clarivex_analysis

client_request = """
I need an e-commerce website with online payments.
It should have a powerful admin dashboard.
The website must be fast and secure.
"""

result = run_clarivex_analysis(client_request)

print("\n========== CLARIVEX FINAL REPORT ==========")

print("\nREQUIREMENTS:", len(result["requirements"]))
for item in result["requirements"]:
    print("-", item.requirement)

print("\nAMBIGUITIES:", len(result["ambiguities"]))
for item in result["ambiguities"]:
    print("-", item.phrase)

print("\nRISKS:", len(result["risks"]))
for item in result["risks"]:
    print("-", item.title, "|", item.impact)

print("\nCLARIFICATION QUESTIONS:",
      len(result["clarification_questions"]))

for item in result["clarification_questions"]:
    print("-", item.question)

# NEW: Missing Decisions Agent output
print("\nMISSING DECISIONS:",
      len(result["missing_decisions"]))

for item in result["missing_decisions"]:
    print("\n- Decision:", item.decision)
    print("  Explanation:", item.explanation)
    print("  Why it matters:", item.why_it_matters)
    print("  Priority:", item.priority)

print("\nVALIDATION:")
print("Valid:", result["validation"].is_valid)
print("Status:", result["validation"].validation_status)

print("\n========== ANALYSIS COMPLETED ==========")
