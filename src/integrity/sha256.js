import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { extname } from 'node:path';
import sharp from 'sharp';
import { imageExtensions } from '../inventory/scan.js';

export async function sha256File(filePath) {
  const hash = createHash('sha256');
  await new Promise((resolve, reject) => {
    const stream = createReadStream(filePath);
    stream.on('data', chunk => hash.update(chunk));
    stream.once('error', reject);
    stream.once('end', resolve);
  });
  return hash.digest('hex');
}

export function duplicateGroups(records) {
  const groups = new Map();
  for (const record of records) {
    if (!record.sha256) continue;
    const group = groups.get(record.sha256) ?? [];
    group.push(record.relativePath);
    groups.set(record.sha256, group);
  }
  return [...groups.entries()].filter(([, paths]) => paths.length > 1)
    .map(([sha256, paths]) => ({ sha256, paths: [...paths].sort() }));
}

async function checkPdfSignature(filePath) {
  const stream = createReadStream(filePath);
  let first = Buffer.alloc(0);
  let last = Buffer.alloc(0);
  for await (const chunk of stream) {
    first = Buffer.concat([first, chunk]).subarray(0, 8);
    last = Buffer.concat([last, chunk]).subarray(-2048);
  }
  const headerOk = first.subarray(0, 5).toString('ascii') === '%PDF-';
  const trailerOk = last.toString('latin1').includes('%%EOF');
  return headerOk && trailerOk ? { status: 'READABLE_SIGNATURE', method: 'header-and-eof' } : { status: 'CORRUPT', method: 'header-and-eof' };
}

export async function checkIntegrity(filePath, extension = extname(filePath).toLowerCase()) {
  try {
    const sha256 = await sha256File(filePath);
    if (imageExtensions.has(extension)) {
      const stats = await sharp(filePath, { failOn: 'error' }).stats();
      return { status: 'READABLE', method: 'sharp-decode', sha256, channels: stats.channels.length };
    }
    if (extension === '.pdf') return { ...(await checkPdfSignature(filePath)), sha256 };
    return { status: 'UNSUPPORTED', method: 'sha256-only', sha256 };
  } catch (error) {
    if (error.code === 'ENOENT') return { status: 'MISSING', error: 'File not found' };
    return { status: 'CORRUPT', error: error.message.slice(0, 300) };
  }
}

export async function enrichWithIntegrity(root, files) {
  const { resolve, relative, sep } = await import('node:path');
  const absoluteRoot = resolve(root);
  const results = [];
  for (const file of files) {
    const absolute = resolve(absoluteRoot, file.relativePath);
    const rel = relative(absoluteRoot, absolute);
    if (rel === '..' || rel.startsWith(`..${sep}`)) throw new Error('Inventory path escaped root');
    const integrity = await checkIntegrity(absolute, file.extension);
    results.push({ ...file, ...integrity });
  }
  return results;
}
