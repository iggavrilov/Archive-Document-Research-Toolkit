import { createWorker } from 'tesseract.js';
import { access, stat } from 'node:fs/promises';
import { extname } from 'node:path';
import { imageExtensions } from '../inventory/scan.js';

export const supportedOcrLanguages = ['rus', 'ron', 'ukr', 'eng', 'pol', 'deu', 'fra'];

export function parseLanguages(value) {
  const languages = [...new Set(String(value ?? '').split('+').map(item => item.trim()).filter(Boolean))];
  if (!languages.length || languages.some(language => !supportedOcrLanguages.includes(language))) {
    throw new Error(`Choose one or more installed language codes: ${supportedOcrLanguages.join(', ')}`);
  }
  return languages;
}

export async function validateOcrConfig(languages, langDataDir) {
  const selected = parseLanguages(languages);
  if (!langDataDir) throw new Error('Set TESSDATA_DIR to a local directory; language models are never downloaded by this toolkit');
  for (const language of selected) {
    const model = `${langDataDir.replace(/[\\/]$/, '')}/${language}.traineddata`;
    try { await access(model); }
    catch { throw new Error(`Missing local OCR model ${language}.traineddata in TESSDATA_DIR`); }
  }
  return selected;
}

export async function recognizeImage(imagePath, { languages = 'eng', langDataDir = process.env.TESSDATA_DIR } = {}) {
  const extension = extname(imagePath).toLowerCase();
  if (!imageExtensions.has(extension)) throw new Error('OCR input must be a supported raster image');
  await stat(imagePath);
  const selected = await validateOcrConfig(languages, langDataDir);
  let worker;
  try {
    worker = await createWorker(selected, 1, { langPath: langDataDir, gzip: false, cacheMethod: 'none', logger: () => {} });
    const result = await worker.recognize(imagePath);
    return {
      text: result.data.text ?? '',
      confidence: Number.isFinite(result.data.confidence) ? result.data.confidence : null,
      languages: selected,
      engine: 'Tesseract.js',
      reviewRequired: true,
      status: 'MACHINE_TRANSCRIPTION_REQUIRES_HUMAN_REVIEW'
    };
  } finally {
    if (worker) await worker.terminate();
  }
}
