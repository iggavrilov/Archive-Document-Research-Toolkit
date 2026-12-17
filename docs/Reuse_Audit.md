# Reuse audit

This repository is a standalone implementation built after reviewing the previously used local research materials. It contains no copied client records, personal names, archival identifiers, original scans, credentials, browser state, or research outputs.

The reusable ideas were the workflow pattern of enhancing a separate image derivative, then comparing OCR text with its source. The earlier OCR scripts were pilot-level scripts tied to local client folders and external module paths; they were not portable library components. Inventory, streaming hash verification, duplicate grouping, catalogs, structured evidence records, coverage tracking, and privacy checks were implemented afresh in this independent project and have synthetic tests.

A separate research application was also reviewed. Its publication rights were not established, and it contains environment-specific behavior. No code, data, or credentials were copied from it; any reuse requires separate ownership and license review.

Feature status in this repository:

- **Implemented and tested:** inventory, streaming SHA-256, exact duplicate grouping, image decode check, PDF header/EOF signature check, non-destructive Sharp image derivative, local Tesseract.js adapter, loopback-only Ollama adapter, contact sheet, HTML catalog, CSV/JSON export, manual evidence and review queue, coverage records, manual classification, privacy scan, license scan, and CLI.
- **Requires local assets/services:** OCR requires user-provided `*.traineddata`; Vision requires a running local Ollama service and an installed compatible model.
- **Experimental limits:** OCR and Vision quality is not validated against historical manuscripts; test coverage validates adapter behavior and error paths, not transcription accuracy.
- **Not implemented:** PDF rendering/OCR, hosted AI, FamilySearch integration, automated identity resolution, archival search, GUI review, or automatic document classification.
