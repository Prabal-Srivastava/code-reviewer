def _sanitize(text: str, max_len: int = 500_000) -> str:
    """Strip control characters and truncate to prevent prompt injection."""
    import unicodedata
    cleaned = "".join(c for c in text if unicodedata.category(c) != "Cc" or c in "\n\t")
    return cleaned[:max_len]


def _get_profile(file_type: str) -> dict:
    """Return the evaluation profile that best matches the detected file type."""
    return _FILE_TYPE_PROFILES.get(file_type, _DEFAULT_CODE_PROFILE)


def _build_checklist_example(checklist: list) -> str:
    """Render checklist items as a JSON array fragment for the prompt schema."""
    items = ",\n      ".join(
        f'{{ "item": "{item}", "passed": true }}' for item in checklist
    )
    return f"[\n      {items}\n    ]"


def _build_quality_indicators_example(indicators: list) -> str:
    """Render quality indicator items as a JSON array fragment for the prompt schema."""
    items = ",\n      ".join(
        f'{{ "label": "{ind}", "passed": true, "note": "Assessed from the submitted code." }}'
        for ind in indicators
    )
    return f"[\n      {items}\n    ]"


def _build_best_practices_example(categories: list) -> str:
    """Render one example best-practice entry per category."""
    entries = []
    for cat in categories[:2]:
        entries.append(
            f'{{\n      "category": "{cat}",\n'
            f'      "practice": "Describe the specific practice for {cat}",\n'
            f'      "status": "VIOLATION",\n'
            f'      "impact": "HIGH",\n'
            f'      "recommendation": "Actionable fix for this {cat} issue."\n'
            f'    }}'
        )
    return "[\n    " + ",\n    ".join(entries) + "\n  ]"


