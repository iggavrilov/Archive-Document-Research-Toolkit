# Privacy Design

- Use only relative file paths in generated reports. Keep output roots separate from originals.
- Do not bundle client images, OCR text, personal names, source collections, browser state, credentials, cookies, local models, or OCR traineddata.
- `.gitignore` excludes sensitive and generated file types. The privacy scanner checks working-tree source, docs, and fixtures; review the Git index and complete history separately before publication.
- Example input is synthetic and labeled as such.
- The optional AI path is loopback-only. There is no hosted API integration.
- Human review is mandatory before a transcription, relationship, or identity claim is marked verified.

The privacy scan is a safeguard, not a guarantee. Inspect the complete file list and repository history before making any repository public.
