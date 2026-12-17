import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { toCsv, writeCsv, writeJson } from '../src/reporting/export.js';
import { createHtmlCatalog } from '../src/catalog/catalog.js';
import { createContactSheet } from '../src/catalog/catalog.js';
import { tempDirectory, writeSyntheticPng } from './helpers.js';

test('CSV quotes delimiters and JSON/CSV exports are readable', async t => {
  const dir = await tempDirectory(t); const rows = [{ name: 'A, "B"', note: 'line\nnext' }];
  const csv = toCsv(rows);
  assert.match(csv, /"A, ""B"""/);
  const csvPath = await writeCsv(join(dir, 'nested', 'items.csv'), rows);
  const jsonPath = await writeJson(join(dir, 'nested', 'items.json'), rows);
  assert.equal(await readFile(csvPath, 'utf8'), csv);
  assert.deepEqual(JSON.parse(await readFile(jsonPath, 'utf8')), rows);
});

test('catalog escapes labels and contact sheet is created from synthetic images', async t => {
  const dir = await tempDirectory(t); const image = join(dir, 'demo.png'); await writeSyntheticPng(image);
  const sheet = await createContactSheet([image], join(dir, 'sheet.jpg'));
  const catalog = await createHtmlCatalog([{ relativePath: 'a&b/demo.png', kind: 'image', sizeBytes: 12 }], join(dir, 'catalog.html'));
  assert.equal(sheet.imageCount, 1); assert.ok((await readFile(sheet.outputPath)).length > 0);
  const html = await readFile(catalog.outputPath, 'utf8');
  assert.match(html, /a&amp;b/);
  assert.equal(catalog.recordCount, 1);
});
