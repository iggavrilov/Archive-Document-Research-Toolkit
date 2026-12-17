# OCR Workflow

1. Run inventory and integrity checks before processing.
2. Choose a small, documented set of pages.
3. Create a derivative in a separate directory. The source image remains unchanged.
4. Set `TESSDATA_DIR` to locally installed Tesseract language data.
5. Select one or more language codes from `rus`, `ron`, `ukr`, `eng`, `pol`, `deu`, `fra`.
6. Save output as machine transcription with `reviewRequired: true`.
7. Compare every uncertain line against the original and record a human review status.

Tesseract.js can use local language data in Node.js. This toolkit checks for each traineddata file before constructing a worker to avoid an implicit language-data download. It does not bundle models. PDF input is not currently supported by the OCR function; render PDF pages locally first.

Historical handwriting may be misread even when confidence is high. Confidence is a prioritization signal, not proof.
