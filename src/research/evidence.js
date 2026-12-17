import { isAbsolute } from 'node:path';

export const reviewStatuses = Object.freeze([
  'NOT_REVIEWED', 'MANUAL_REVIEW_REQUIRED', 'POSSIBLE_MATCH', 'MATCH_VERIFIED', 'REVIEWED_NO_MATCH', 'UNREADABLE'
]);

function relativeSource(value) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('sourcePath must be a relative path using forward slashes');
  const portable = value.replaceAll('\\', '/');
  if (isAbsolute(value) || /^[A-Za-z]:\//u.test(value) || portable.startsWith('//') || value.includes('\\')) {
    throw new Error('sourcePath must be a relative path using forward slashes');
  }
  if (portable === '.' || portable === '..' || portable.split('/').includes('..')) throw new Error('sourcePath cannot escape the source root');
  return value;
}

export function createEvidenceRecord(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Evidence record must be an object');
  const required = ['id', 'sourcePath', 'sourceDescription', 'claim', 'status'];
  for (const key of required) if (typeof input[key] !== 'string' || !input[key].trim()) throw new Error(`Missing evidence field: ${key}`);
  if (!reviewStatuses.includes(input.status)) throw new Error('Unknown review status');
  if (input.status === 'REVIEWED_NO_MATCH' && !input.reviewNote?.trim()) throw new Error('A no-match status requires a scope and reviewer note');
  return {
    id: input.id.trim(), sourcePath: relativeSource(input.sourcePath), archiveReference: input.archiveReference?.trim() ?? '',
    sourceDescription: input.sourceDescription.trim(), claim: input.claim.trim(), transcription: input.transcription?.trim() ?? '',
    citation: input.citation?.trim() ?? '', reviewer: input.reviewer?.trim() ?? '', reviewNote: input.reviewNote?.trim() ?? '',
    status: input.status, machineGenerated: Boolean(input.machineGenerated), createdAt: input.createdAt ?? new Date().toISOString()
  };
}

export function manualReviewQueue(records) {
  return records.filter(record => ['NOT_REVIEWED', 'MANUAL_REVIEW_REQUIRED', 'POSSIBLE_MATCH', 'UNREADABLE'].includes(record.status));
}
