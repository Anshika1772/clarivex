
from app.agents.requirement_analyst import analyze_requirements


client_request = """
I need an e-commerce website where customers can browse products
and purchase them online. I also need an admin dashboard.
The website should be fast and easy to use.
"""

results = analyze_requirements(client_request)

for index, requirement in enumerate(results, start=1):
    print(f"\nRequirement {index}")
    print("Text:", requirement.requirement)
    print("Source:", requirement.source_text)
    print("Category:", requirement.category)
    print("Status:", requirement.status)
