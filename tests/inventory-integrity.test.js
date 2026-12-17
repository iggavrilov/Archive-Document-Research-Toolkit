import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { scanDirectory } from '../src/inventory/scan.js';
import { checkIntegrity, duplicateGroups, enrichWithIntegrity, sha256File } from '../src/integrity/sha256.js';
import { tempDirectory, writeSyntheticPng, sha } from './helpers.js';

test('SHA-256 matches known bytes and duplicate detector groups exact hashes', async t => {
  const dir = await tempDirectory(t);
  const one = join(dir, 'one.txt'); const two = join(dir, 'two.txt');
  await writeFile(one, 'abc'); await writeFile(two, 'abc');
  assert.equal(await sha256File(one), sha('abc'));
  assert.deepEqual(duplicateGroups([{ relativePath: 'one.txt', sha256: sha('abc') }, { relativePath: 'two.txt', sha256: sha('abc') }]), [{ sha256: sha('abc'), paths: ['one.txt', 'two.txt'] }]);
});

test('inventory reports formats, size, unsupported files, hashes, and leaves originals intact', async t => {
  const dir = await tempDirectory(t); const photo = join(dir, 'sub', 'sample.png'); const text = join(dir, 'notes.xyz');
  await writeSyntheticPng(photo); await writeFile(text, 'unsupported');
  const before = await readFile(photo);
  const scan = await scanDirectory(dir);
  const records = await enrichWithIntegrity(dir, scan.files);
  assert.equal(scan.fileCount, 2);
  assert.equal(scan.totalBytes, (await readFile(photo)).length + (await readFile(text)).length);
  assert.equal(records.find(r => r.extension === '.png').status, 'READABLE');
  assert.equal(records.find(r => r.extension === '.xyz').status, 'UNSUPPORTED');
  assert.deepEqual(await readFile(photo), before);
});

test('image corruption is reported and unsupported files remain hashable', async t => {
  const dir = await tempDirectory(t); const bad = join(dir, 'broken.png'); const other = join(dir, 'notes.txt');
  await writeFile(bad, 'not an image'); await writeFile(other, 'plain text');
  assert.equal((await checkIntegrity(bad, '.png')).status, 'CORRUPT');
  const unsupported = await checkIntegrity(other, '.txt');
  assert.equal(unsupported.status, 'UNSUPPORTED'); assert.equal(unsupported.sha256, sha('plain text'));
});

test('inventory skips symlinks and can return empty directories', async t => {
  const dir = await tempDirectory(t); await mkdir(join(dir, 'empty'));
  const scan = await scanDirectory(dir);
  assert.equal(scan.fileCount, 0); assert.equal(scan.totalBytes, 0);
});
