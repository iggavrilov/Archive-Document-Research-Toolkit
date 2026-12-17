import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { writeSyntheticPng } from './helpers.js';

test('CLI inventory writes reports outside source and leaves source bytes unchanged', async t => {
  const root = await mkdtemp(join(tmpdir(), 'archive-toolkit-cli-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const source = join(root, 'source'); const output = join(root, 'reports'); await mkdir(source);
  const image = await writeSyntheticPng(join(source, 'demo.png'));
  const before = createHash('sha256').update(await readFile(image)).digest('hex');
  const run = spawnSync(process.execPath, ['scripts/archive-toolkit.mjs', 'inventory', source, '--out', output], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  const report = JSON.parse(await readFile(join(output, 'inventory.json'), 'utf8'));
  assert.equal(report.fileCount, 1); assert.equal(report.records[0].relativePath, 'demo.png');
  const after = createHash('sha256').update(await readFile(image)).digest('hex');
  assert.equal(after, before);
  const blocked = spawnSync(process.execPath, ['scripts/archive-toolkit.mjs', 'inventory', source, '--out', join(source, 'reports')], { encoding: 'utf8' });
  assert.notEqual(blocked.status, 0); assert.match(blocked.stderr, /outside the source/i);
});
