import test from 'node:test';
import assert from 'node:assert/strict';
import { createEvidenceRecord, manualReviewQueue } from '../src/research/evidence.js';
import { createCoverageRecord } from '../src/research/coverage.js';
import { classifyDocument } from '../src/research/classification.js';

test('evidence records require review and reject paths escaping the project on every OS', () => {
  const record = createEvidenceRecord({ id: 'e-1', sourcePath: 'images/page-1.jpg', sourceDescription: 'Synthetic image', claim: 'Name appears in margin', status: 'NOT_REVIEWED' });
  assert.equal(manualReviewQueue([record]).length, 1);
  assert.throws(() => createEvidenceRecord({ id: 'e-2', sourcePath: '../outside.jpg', sourceDescription: 'x', claim: 'x', status: 'NOT_REVIEWED' }), /escape/i);
  assert.throws(() => createEvidenceRecord({ id: 'e-3', sourcePath: 'C:/outside.jpg', sourceDescription: 'x', claim: 'x', status: 'NOT_REVIEWED' }), /relative/i);
  assert.throws(() => createCoverageRecord({ scope: 'demo', source: 'sample', sourcePath: 'C:/private/image.jpg', status: 'NOT_REVIEWED' }), /relative/i);
  assert.throws(() => classifyDocument({ relativePath: 'C:/private/image.jpg', type: 'birth', classifiedBy: 'Researcher' }), /relative/i);
});

test('coverage prevents unreviewed no-match assertions and classification stays manual', () => {
  assert.throws(() => createCoverageRecord({ source: 'demo collection', scope: '1890-1892', status: 'REVIEWED_NO_MATCH' }), /reviewer/i);
  const covered = createCoverageRecord({ source: 'demo collection', scope: '1890-1892', status: 'REVIEWED_NO_MATCH', reviewedBy: 'Researcher', framesReviewed: [1, 2], reviewNote: 'All listed images inspected' });
  assert.equal(covered.status, 'REVIEWED_NO_MATCH');
  assert.throws(() => classifyDocument({ relativePath: 'page.jpg', type: 'birth', automated: true }), /reviewer/i);
  assert.equal(classifyDocument({ relativePath: 'page.jpg', type: 'birth', classifiedBy: 'Researcher' }).classificationMethod, 'manual');
});
