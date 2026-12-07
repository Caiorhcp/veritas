# Python

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

## Philosophy

**STRUCTURE:** Use modern Python Type Hints (typing). Structure the code in modular packages.

## Technologies

- Formatting/Linting: ruff.
- Tests: pytest.
- Base validation: Pydantic.
- Environment: manage libraries and versions with `uv`.

## Prohibitions (violation = error)

1. **CLEAN CODE:** Follow PEP8 strictly and write clear docstrings.
2. **TYPING:** Use Type Hints generously for every function and class signature.
3. **VALIDATION:** Pydantic is preferred for parsers of structured data.

## Additional resources

- Structure and architecture: [architecture.md](architecture.md)

## Origin

Ported from `scaffold/stacks/python.py` in Veritas v1, where it lived as a string inside Python.
