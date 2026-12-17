# Architecture

## Components

- `src/inventory`: recursive scan, relative paths, file type and size.
- `src/integrity`: streaming SHA-256, exact duplicate grouping, and structural corruption checks.
- `src/imaging`: separate derivative creation; never overwrites its input.
- `src/ocr`: local Tesseract.js worker and explicit local traineddata validation.
- `src/vision`: loopback-only Ollama adapter with model and image-size checks.
- `src/catalog`: image contact sheets and escaped HTML directory catalogs.
- `src/reporting`: CSV and JSON serialization.
- `src/research`: manual classifications, evidence citations, review queue, and coverage matrix.
- `scripts`: CLI, privacy/dependency checks, syntax checks.

## Data flow

The inventory stores relative paths and never reads document text. Integrity hashes are streamed. Image preprocessing writes a new file to an explicit output path. OCR/Vision return machine output with `reviewRequired: true`. Research evidence is a separate user-authored record that links a relative source path and a review status. CSV/JSON exports contain only fields the caller provides.

## Trust boundaries

- Local user files are untrusted input. File parsers can fail; outputs are capped/validated where practical.
- Vision uses only a loopback URL and rejects redirects to prevent accidental hosted API transmission.
- Research content can contain personal data. The toolkit does not anonymize records automatically; the repository privacy scanner blocks known client terms, private paths, credentials, and data/model file types in public project content.
- Generated reports should be kept outside the source archive and reviewed before sharing.
