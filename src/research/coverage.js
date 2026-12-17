import { isAbsolute } from 'node:path';

const coverageStatuses = ['NOT_REVIEWED', 'PARTIAL', 'REVIEWED_NO_MATCH', 'MATCH_FOUND', 'ACCESS_RESTRICTED', 'UNREADABLE'];

export function createCoverageRecord(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Coverage record must be an object');
  for (const key of ['scope', 'source', 'status']) if (typeof input[key] !== 'string' || !input[key].trim()) throw new Error(`Missing coverage field: ${key}`);
  if (!coverageStatuses.includes(input.status)) throw new Error('Unknown coverage status');
  if (input.status === 'REVIEWED_NO_MATCH' && (!input.reviewedBy?.trim() || !input.reviewNote?.trim() || !input.framesReviewed?.length)) {
    throw new Error('REVIEWED_NO_MATCH requires a reviewer, reviewed frames, and a scope note');
  }
  if (input.sourcePath) {
    const portable = input.sourcePath.replaceAll('\\', '/');
    if (isAbsolute(input.sourcePath) || /^[A-Za-z]:\//u.test(input.sourcePath) || portable.startsWith('//') || portable.split('/').includes('..')) {
      throw new Error('Coverage sourcePath must remain relative');
    }
  }
  return {
    scope: input.scope.trim(), source: input.source.trim(), sourcePath: input.sourcePath ?? '',
    yearFrom: input.yearFrom ?? null, yearTo: input.yearTo ?? null,
    framesReviewed: [...(input.framesReviewed ?? [])], reviewedBy: input.reviewedBy?.trim() ?? '',
    status: input.status, result: input.result?.trim() ?? '', reviewNote: input.reviewNote?.trim() ?? '',
    updatedAt: input.updatedAt ?? new Date().toISOString()
  };
}
