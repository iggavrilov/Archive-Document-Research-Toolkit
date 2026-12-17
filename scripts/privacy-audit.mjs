import { readdir, readFile, stat } from 'node:fs/promises';
import { extname, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const ignored = new Set(['.git', 'node_modules']);
const forbiddenExtensions = new Set(['.env', '.pdf', '.jpg', '.jpeg', '.png', '.tif', '.tiff', '.webp', '.traineddata', '.gguf', '.safetensors', '.onnx', '.pt', '.pth', '.cookie', '.sqlite', '.db', '.zip', '.7z', '.rar', '.doc', '.docx', '.xls', '.xlsx', '.csv', '.eml', '.msg', '.mp3', '.mp4']);
const secretPatterns = [
  { name: 'private-key', pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i },
  { name: 'aws-access-key', pattern: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'github-token', pattern: /\b(?:ghp|gho|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b/ },
  { name: 'api-token-assignment', pattern: /\b(?:api[_-]?key|access[_-]?token|client[_-]?secret)\s*[:=]\s*["'][A-Za-z0-9_./+=-]{16,}["']/i },
  { name: 'local-private-path', pattern: /[A-Za-z]:[\\/](?:Users|ArchiveResearch)[\\/][^\s"'<>]+/i }
];

export function scanText(text, blockedTerms = []) {
  const findings = secretPatterns.filter(item => item.pattern.test(text)).map(item => item.name);
  for (const term of blockedTerms) if (term && text.toLocaleLowerCase().includes(term.toLocaleLowerCase())) findings.push('private-term');
  return [...new Set(findings)];
}

async function walk(root, dir, found, blockedTerms) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && ignored.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isSymbolicLink()) { found.push({ path: relative(root, path), category: 'symlink' }); continue; }
    if (entry.isDirectory()) { await walk(root, path, found, blockedTerms); continue; }
    const extension = extname(entry.name).toLowerCase();
    if (forbiddenExtensions.has(extension) || entry.name === '.env') { found.push({ path: relative(root, path), category: 'sensitive-file-type' }); continue; }
    const info = await stat(path);
    if (info.size > 2 * 1024 * 1024) { found.push({ path: relative(root, path), category: 'large-file' }); continue; }
    try {
      const text = await readFile(path, 'utf8');
      for (const category of scanText(text, blockedTerms)) found.push({ path: relative(root, path), category });
    } catch { found.push({ path: relative(root, path), category: 'unreadable-for-privacy-scan' }); }
  }
}

async function loadBlockedTerms(root) {
  const file = process.env.PRIVACY_BLOCKLIST_FILE;
  if (!file) return [];
  const absolute = resolve(file);
  const rel = relative(resolve(root), absolute);
  if (!rel.startsWith(`..${sep}`) && rel !== '..' && !rel.startsWith(sep)) throw new Error('Privacy blocklist must remain outside the repository');
  return (await readFile(absolute, 'utf8')).split(/\r?\n/u).map(line => line.trim()).filter(line => line && !line.startsWith('#'));
}

export async function auditRepository(root = process.cwd()) {
  const absoluteRoot = resolve(root);
  const findings = [];
  await walk(absoluteRoot, absoluteRoot, findings, await loadBlockedTerms(absoluteRoot));
  return findings;
}

if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? '')).href) {
  const findings = await auditRepository();
  if (findings.length) {
    console.error(JSON.stringify({ status: 'BLOCKED', findings }, null, 2));
    process.exitCode = 1;
  } else console.log('PRIVACY_SCAN_PASS: scanned repository files; no configured private terms, credential patterns, or prohibited file types found.');
}
