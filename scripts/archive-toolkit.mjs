import { isAbsolute, relative, resolve, sep } from 'node:path';
import { scanDirectory, imageExtensions } from '../src/inventory/scan.js';
import { enrichWithIntegrity, duplicateGroups } from '../src/integrity/sha256.js';
import { preprocessImage } from '../src/imaging/preprocess.js';
import { recognizeImage } from '../src/ocr/tesseract.js';
import { transcribeWithOllama } from '../src/vision/ollama.js';
import { createContactSheet, createHtmlCatalog } from '../src/catalog/catalog.js';
import { writeCsv, writeJson } from '../src/reporting/export.js';

function argValue(args, name, fallback = undefined) {
  const index = args.indexOf(name);
  return index < 0 ? fallback : args[index + 1];
}
function inside(parent, child) {
  const rel = relative(resolve(parent), resolve(child));
  return rel === '' || (rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel));
}
function required(value, label) { if (!value) throw new Error(`Missing ${label}`); return value; }

async function run() {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'inventory') {
    const input = resolve(required(args[0], 'input directory'));
    const output = resolve(required(argValue(args, '--out'), '--out directory'));
    if (inside(input, output)) throw new Error('Inventory reports must be written outside the source directory');
    const scan = await scanDirectory(input);
    const records = await enrichWithIntegrity(input, scan.files);
    const report = { rootLabel: 'local input directory', fileCount: records.length, totalBytes: scan.totalBytes,
      unsupportedCount: records.filter(item => !item.supported).length, readErrors: scan.errors,
      duplicates: duplicateGroups(records), records };
    await writeJson(resolve(output, 'inventory.json'), report);
    await writeCsv(resolve(output, 'inventory.csv'), records);
    console.log(JSON.stringify({ fileCount: report.fileCount, totalBytes: report.totalBytes, duplicates: report.duplicates.length, output: 'inventory.json + inventory.csv' }));
    return;
  }
  if (command === 'preprocess') {
    const input = required(args[0], 'input image');
    const output = required(argValue(args, '--out'), '--out image');
    console.log(JSON.stringify(await preprocessImage(input, output)));
    return;
  }
  if (command === 'ocr') {
    const input = required(args[0], 'input image');
    const languages = argValue(args, '--lang', 'eng');
    console.log(JSON.stringify(await recognizeImage(input, { languages }), null, 2));
    return;
  }
  if (command === 'vision') {
    const input = required(args[0], 'input image');
    const prompt = required(argValue(args, '--prompt'), '--prompt');
    console.log(JSON.stringify(await transcribeWithOllama(input, { prompt }), null, 2));
    return;
  }
  if (command === 'catalog') {
    const input = resolve(required(args[0], 'input directory'));
    const output = resolve(required(argValue(args, '--out'), '--out HTML file'));
    if (inside(input, output)) throw new Error('Write the catalog outside the source directory');
    const scan = await scanDirectory(input);
    const images = scan.files.filter(file => imageExtensions.has(file.extension));
    const records = scan.files.map(file => ({ ...file, relativePath: file.relativePath }));
    const result = await createHtmlCatalog(records, output);
    console.log(JSON.stringify({ ...result, images: images.length }));
    return;
  }
  if (command === 'contact-sheet') {
    const input = resolve(required(args[0], 'input directory'));
    const output = resolve(required(argValue(args, '--out'), '--out image'));
    if (inside(input, output)) throw new Error('Write contact sheets outside the source directory');
    const scan = await scanDirectory(input);
    const images = scan.files.filter(file => imageExtensions.has(file.extension)).map(file => resolve(input, file.relativePath));
    const result = await createContactSheet(images, output);
    console.log(JSON.stringify(result));
    return;
  }
  throw new Error('Usage: inventory|preprocess|ocr|vision|catalog|contact-sheet <path> --out <path> [options]');
}

run().catch(error => { console.error(`ERROR: ${error.message}`); process.exitCode = 1; });
