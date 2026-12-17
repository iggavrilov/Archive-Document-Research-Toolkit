# Testing Strategy

Automated tests use generated synthetic SVG/PNG data and temporary directories. They cover inventory, SHA-256, duplicate groups, corruption, unsupported formats, derivative preservation, report escaping, local-only Vision behavior, missing OCR configuration, research status validation, and privacy scanning.

The tests do not download real records, call FamilySearch, invoke a remote API, require OCR model weights, or claim historical transcription accuracy. The CI workflow is configured to run lint/syntax checks, unit tests, privacy checks, dependency license checks, and a Gitleaks scan against repository content. Its first run is pending publication.
