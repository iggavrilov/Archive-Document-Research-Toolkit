import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { auditRepository, scanText } from '../scripts/privacy-audit.mjs';
import { tempDirectory } from './helpers.js';

test('privacy scanning detects generic credentials, local paths and injected synthetic terms', () => {
  const credential = 'api_key="' + ['abcdefghijk', 'mno123456'].join('') + '"';
  assert.ok(scanText(credential).includes('api-token-assignment'));
  assert.ok(scanText('See C:\\Users\\Example\\private\\notes.txt').includes('local-private-path'));
  assert.ok(scanText('SYNTHETIC_PRIVATE_TERM', ['SYNTHETIC_PRIVATE_TERM']).includes('private-term'));
});

test('repository audit reports blocked file types and private markers', async t => {
  const dir = await tempDirectory(t); const repo = join(dir, 'repo'); await mkdir(repo);
  await writeFile(join(repo, 'notes.md'), 'SYNTHETIC_PRIVATE_TERM');
  await writeFile(join(repo, 'scan.pdf'), '%PDF-1.7');
  const prior = process.env.PRIVACY_BLOCKLIST_FILE;
  const block = join(dir, 'terms.txt'); await writeFile(block, 'SYNTHETIC_PRIVATE_TERM');
  process.env.PRIVACY_BLOCKLIST_FILE = block;
  try {
    const findings = await auditRepository(repo);
    assert.ok(findings.some(item => item.category === 'private-term'));
    assert.ok(findings.some(item => item.category === 'sensitive-file-type'));
  } finally { if (prior === undefined) delete process.env.PRIVACY_BLOCKLIST_FILE; else process.env.PRIVACY_BLOCKLIST_FILE = prior; }
});
