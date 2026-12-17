import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { preprocessImage } from '../src/imaging/preprocess.js';
import { tempDirectory, writeSyntheticPng, sha } from './helpers.js';

test('preprocessing creates a new derivative and preserves the source bytes', async t => {
  const dir = await tempDirectory(t); const input = join(dir, 'source.png'); const output = join(dir, 'processed', 'derivative.jpg');
  await writeSyntheticPng(input);
  const before = await readFile(input);
  const result = await preprocessImage(input, output);
  assert.equal(result.originalSha256, sha(before));
  assert.deepEqual(await readFile(input), before);
  assert.ok((await readFile(output)).length > 0);
  assert.equal(result.outputPath, output);
});

test('preprocessing refuses to overwrite the original and validates quality', async t => {
  const dir = await tempDirectory(t); const input = join(dir, 'source.png'); await writeSyntheticPng(input);
  await assert.rejects(preprocessImage(input, input), /must differ/);
  await assert.rejects(preprocessImage(input, join(dir, 'out.jpg'), { quality: 101 }), /quality/);
});
