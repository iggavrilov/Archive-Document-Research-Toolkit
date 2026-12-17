const documentTypes = Object.freeze(['birth', 'marriage', 'death', 'census', 'service', 'legal', 'education', 'photograph', 'correspondence', 'unknown']);

export function classifyDocument({ relativePath, type = 'unknown', classifiedBy, note = '' }) {
  if (typeof relativePath !== 'string' || !relativePath.trim() || relativePath.startsWith('/') || /^[A-Za-z]:[\\/]/u.test(relativePath) || relativePath.startsWith('\\\\') || relativePath.split(/[\\/]/).includes('..')) throw new Error('Provide a relative document path');
  if (!documentTypes.includes(type)) throw new Error('Unknown document type');
  if (typeof classifiedBy !== 'string' || !classifiedBy.trim()) throw new Error('Manual classification must name a reviewer');
  return { relativePath: relativePath.replaceAll('\\', '/'), type, classificationMethod: 'manual', classifiedBy: classifiedBy.trim(), note: String(note).trim() };
}

export { documentTypes };
