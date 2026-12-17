import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { supportedOcrLanguages, recognizeImage } from '../src/ocr/tesseract.js';
import { transcribeWithOllama, validateOllamaUrl } from '../src/vision/ollama.js';
import { tempDirectory, writeSyntheticPng, mockOllama } from './helpers.js';

test('OCR language selection requires installed local traineddata', async t => {
  const dir = await tempDirectory(t); const image = join(dir, 'demo.png'); await writeSyntheticPng(image);
  assert.deepEqual(supportedOcrLanguages, ['rus', 'ron', 'ukr', 'eng', 'pol', 'deu', 'fra']);
  await assert.rejects(() => recognizeImage(image, { languages: 'eng', langDataDir: join(dir, 'missing') }), /traineddata/i);
  await assert.rejects(() => recognizeImage(image, { languages: 'zzz', langDataDir: dir }), /language codes/i);
});

test('Ollama adapter only accepts loopback and sends selected raster to installed model', async t => {
  const dir = await tempDirectory(t); const image = join(dir, 'demo.png'); await writeSyntheticPng(image);
  const mock = await mockOllama(t);
  assert.throws(() => validateOllamaUrl('https://example.com'), /loopback/i);
  assert.throws(() => validateOllamaUrl('http://example.com'), /loopback/i);
  assert.equal(validateOllamaUrl('http://[::1]:11434'), 'http://[::1]:11434');
  assert.throws(() => validateOllamaUrl('http://127.0.0.1:11434/other'), /loopback/i);
  const result = await transcribeWithOllama(image, { model: 'test-vl', prompt: 'Read the demo', baseUrl: mock.baseUrl });
  assert.equal(result.reviewRequired, true); assert.equal(result.status, 'MACHINE_TRANSCRIPTION_REQUIRES_HUMAN_REVIEW');
  assert.deepEqual(mock.requests.map(request => request.path), ['/api/tags', '/api/generate']);
  assert.equal(mock.requests[1].body.images.length, 1); assert.equal(mock.requests[1].body.model, 'test-vl');
  await assert.rejects(() => transcribeWithOllama(image, { model: 'test-vl', prompt: 'Read', baseUrl: 'http://example.com' }), /loopback/i);
});
