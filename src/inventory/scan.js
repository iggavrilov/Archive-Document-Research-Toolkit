import { readdir, lstat, realpath } from 'node:fs/promises';
import { extname, relative, resolve, sep } from 'node:path';

export const imageExtensions = new Set(['.jpg', '.jpeg', '.png', '.tif', '.tiff', '.webp', '.gif', '.bmp']);
export const supportedExtensions = new Set([...imageExtensions, '.pdf']);

function kindFor(extension) {
  if (imageExtensions.has(extension)) return 'image';
  if (extension === '.pdf') return 'pdf';
  return 'other';
}

function safeRelative(root, file) {
  const rel = relative(root, file);
  if (!rel || rel === '..' || rel.startsWith(`..${sep}`) || resolve(root, rel) !== file) {
    throw new Error('Resolved file escaped the inventory root');
  }
  return rel.split(sep).join('/');
}

export async function scanDirectory(root, { excludeDirectories = ['.git', 'node_modules'] } = {}) {
  const absoluteRoot = resolve(root);
  const resolvedRoot = await realpath(absoluteRoot);
  const files = [];
  const errors = [];
  async function walk(directory) {
    let entries;
    try { entries = await readdir(directory, { withFileTypes: true }); }
    catch (error) { errors.push({ path: safeRelative(absoluteRoot, directory), error: error.message }); return; }
    entries.sort((a, b) => a.name.localeCompare(b.name, 'en'));
    for (const entry of entries) {
      const fullPath = resolve(directory, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) {
        if (!excludeDirectories.includes(entry.name)) await walk(fullPath);
        continue;
      }
      if (!entry.isFile()) continue;
      try {
        const stats = await lstat(fullPath);
        const extension = extname(entry.name).toLowerCase();
        const kind = kindFor(extension);
        files.push({
          relativePath: safeRelative(absoluteRoot, fullPath),
          fileName: entry.name,
          extension,
          kind,
          supported: supportedExtensions.has(extension),
          sizeBytes: stats.size,
          modifiedAt: stats.mtime.toISOString()
        });
      } catch (error) {
        errors.push({ path: safeRelative(absoluteRoot, fullPath), error: error.message });
      }
    }
  }
  if (!resolvedRoot) throw new Error('Inventory root is unavailable');
  await walk(absoluteRoot);
  return { root: absoluteRoot, files, errors, fileCount: files.length, totalBytes: files.reduce((sum, file) => sum + file.sizeBytes, 0) };
}
