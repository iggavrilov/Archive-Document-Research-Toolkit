# Archive Document Research Toolkit

A local-first Node.js toolkit for preparing archival images, checking file integrity, running multilingual OCR, and keeping research evidence reviewable. It is intended for genealogists, archivists, digital humanities teams, and engineers building document workflows.

## Problem addressed

Archive projects often combine fragile scans, inconsistent filenames, repeated copies, hard-to-read handwriting, and research notes spread across spreadsheets. This toolkit creates a reproducible local workflow that inventories files, detects exact duplicates, prepares separate image derivatives, records OCR output with review status, and links each conclusion to a source.

## Implemented features

- Recursive file inventory with relative paths, format, byte size, and readable/unsupported type reporting.
- Streaming SHA-256 hashes, exact duplicate groups, and basic corruption checks for common images and PDF signatures.
- Non-destructive image enhancement using Sharp. The source and output paths must differ.
- Tesseract.js OCR with local language data only; supported language codes are `rus`, `ron`, `ukr`, `eng`, `pol`, `deu`, and `fra` when those traineddata files are installed.
- Optional Ollama Vision requests to a loopback server only. No hosted AI endpoint is supported.
- Contact sheet and self-contained HTML catalog generation from image lists.
- JSON/CSV reporting, evidence records, manual review queue, manual document classification, and research coverage tracking.
- Local privacy checks and CI tests using synthetic fixtures only.

## Architecture

```text
files → inventory → SHA-256 / integrity → image derivatives → OCR or local Vision
     ↘ catalog/contact sheet                ↘ evidence + human review + coverage
                                             ↘ CSV / JSON / HTML reports
```

See [Reuse Audit](docs/Reuse_Audit.md), [Architecture](docs/Architecture.md), [OCR Workflow](docs/OCR_Workflow.md), [Local AI Vision](docs/Local_AI_Vision.md), [Evidence Management](docs/Evidence_Management.md), [Testing Strategy](docs/Testing_Strategy.md), and [Privacy Design](docs/Privacy_Design.md).

## Requirements

- Node.js 22.18 or later.
- npm.
- For image processing and contact sheets: Sharp (installed by npm).
- For OCR: local Tesseract.js language data. This repository does not include language models.
- For optional Vision: Ollama and a locally installed vision model. The toolkit does not download models.

## Installation

```bash
git clone https://github.com/iggavrilov/Archive-Document-Research-Toolkit.git
cd Archive-Document-Research-Toolkit
npm ci
Copy-Item .env.example .env
```

Use `.env.example` as a reference, but set these values in your shell environment; the toolkit does not load `.env` files automatically. Set `TESSDATA_DIR` to a directory containing the requested `*.traineddata` files. Set `OLLAMA_BASE_URL` and `OLLAMA_MODEL` only if you use local Vision. Keep model weights and OCR data outside this repository.

## Quick start

All paths are local. Outputs should be placed in a separate working directory from source documents.

```bash
node scripts/archive-toolkit.mjs inventory "D:/Archive/Originals" --out "D:/Archive/Reports"
node scripts/archive-toolkit.mjs preprocess "D:/Archive/Originals/page-001.jpg" --out "D:/Archive/Processed/page-001.jpg"
node scripts/archive-toolkit.mjs ocr "D:/Archive/Processed/page-001.jpg" --lang rus+eng
node scripts/archive-toolkit.mjs vision "D:/Archive/Processed/page-001.jpg" --prompt "Transcribe only visible text. Mark uncertain text as [unclear]."
node scripts/archive-toolkit.mjs catalog "D:/Archive/Originals" --out "D:/Archive/Reports/catalog.html"
```

`inventory` writes JSON and CSV registries, including hashes and duplicate groups. OCR and Vision outputs are marked machine-generated and require human review. Use `evidence` helpers from `src/research` to record source citations, review decisions, and coverage.

## Configuration

| Variable | Purpose | Default |
|---|---|---|
| `TESSDATA_DIR` | Local Tesseract traineddata directory | unset; OCR stops with a clear error |
| `OLLAMA_BASE_URL` | Local Ollama API base | `http://127.0.0.1:11434` |
| `OLLAMA_MODEL` | Installed local vision model | unset; required for Vision |

The Vision adapter rejects non-loopback hosts, redirects, oversized images, and uninstalled models. It sends only the selected file to the local Ollama process.

## Example workflow

1. Inventory the source directory and save the registry outside the source tree.
2. Review hash groups and integrity flags; retain originals as read-only evidence.
3. Select a small set of pages for preprocessing and OCR.
4. Compare raw and enhanced derivatives; keep both outputs and preserve the source hash.
5. Open machine text beside the original image and record corrections with a reviewer and status.
6. Add citations and coverage decisions to the research register.
7. Export reports, then inspect any candidate identity against the original page.

## Human in the loop

OCR and AI Vision are transcription aids, not historical authorities. Every name, date, relationship, place, and archival reference must be checked against the original image. Store uncertain readings as uncertain; do not convert model guesses into facts.

## Tests and local checks

```bash
npm run lint
npm test
npm run privacy:check
npm run licenses:check
```

Tests create synthetic documents in temporary folders. They do not use client records, external APIs, real archive photographs, or model weights. CI is configured in `.github/workflows/ci.yml`; no CI result is claimed until a GitHub Actions run completes.

## Privacy and security

Processing is local by default. No account login, browser automation, archive downloads, or hosted API integration is included. The example record is explicitly synthetic. Run the privacy scan before sharing outputs. Never publish source images, OCR text, family data, credentials, `.env`, or model files.

## Known limitations

- Handwriting recognition quality depends on scan quality, language model, and historical script; the project does not certify transcriptions.
- OCR requires language data installed locally by the user; the repository has no traineddata files.
- Image integrity checks decode supported image formats. PDF checking is structural and does not replace a full PDF validator.
- PDF rendering and OCR are not implemented; rasterize pages with a trusted local tool before processing.
- Contact sheets cover common image formats supported by Sharp; very large image sets may need batching.
- Research records are user-authored and are not an archival authority or person-matching engine.
- There is no FamilySearch integration or automated archive search.

## Roadmap

- Add optional local PDF rendering with page-level provenance.
- Add a review UI for image/transcription comparison.
- Add configurable archival citation schemas and validation.
- Improve large-batch contact sheet pagination and resumable processing.
- Expand privacy tests for generated reports and file metadata.
