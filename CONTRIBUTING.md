# Contributing

Contributions should preserve local-first processing and the human-review workflow.

1. Use synthetic fixtures only. Never attach archival images, client exports, personal information, model weights, or secrets.
2. Add or update automated tests for behavior and failure cases.
3. Run `npm run lint`, `npm test`, `npm run privacy:check`, and `npm run licenses:check` before opening a pull request.
4. Keep originals immutable: processing writes to a separate output path.
5. Do not present OCR or model output as verified transcription.
6. Use clear, focused changes and update the relevant docs and changelog.

Pull requests are reviewed for privacy, dependency licensing, security, and test coverage.
