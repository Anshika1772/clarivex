
from app.orchestrator.graph import run_clarivex_analysis
from app.services.brief_generator import generate_project_brief


client_request = """
I need an e-commerce website with online payments.
It should have a powerful admin dashboard.
The website must be fast and secure.
"""

print("Running CLARIVEX analysis...")

result = run_clarivex_analysis(client_request)

print("Generating final project brief...")

brief = generate_project_brief(
    client_request,
    result
)

print("\n========== CLARIVEX FINAL PROJECT BRIEF ==========")

for section, content in brief.items():

    print(f"\n--- {section.upper().replace('_', ' ')} ---")

    if isinstance(content, list):
        for item in content:
            print(item)

    else:
        print(content)
