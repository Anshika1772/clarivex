from app.agents.intent_detective import detect_ambiguities

client_request = """
I need a fast, modern and user-friendly e-commerce website.
It should have secure payment and a powerful admin dashboard.
"""

results = detect_ambiguities(client_request)

for index, item in enumerate(results, start=1):
    print(f"\nAmbiguity {index}")
    print("Phrase:", item.phrase)
    print("Explanation:", item.explanation)
    print("Possible interpretations:", item.possible_interpretations)
    print("Severity:", item.severity)