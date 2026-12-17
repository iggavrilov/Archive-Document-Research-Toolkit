import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

export async function tempDirectory(t) {
  const dir = await mkdtemp(join(tmpdir(), 'archive-toolkit-test-'));
  t.after(async () => rm(dir, { recursive: true, force: true }));
  return dir;
}

export async function writeSyntheticPng(filePath, text = 'SYNTHETIC DEMO') {
  await mkdir(join(filePath, '..'), { recursive: true });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160"><rect width="100%" height="100%" fill="white"/><text x="14" y="88" font-size="24">${text}</text></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(filePath);
  return filePath;
}

export const sha = value => createHash('sha256').update(value).digest('hex');

export async function mockOllama(t, digest = 'a'.repeat(64)) {
  const requests = [];
  const server = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    const parsed = JSON.parse(body || '{}');
    requests.push({ path: req.url, body: parsed });
    res.setHeader('content-type', 'application/json');
    if (req.url === '/api/tags') res.end(JSON.stringify({ models: [{ name: 'test-vl:latest', digest, size: 1000 }] }));
    else if (req.url === '/api/generate') res.end(JSON.stringify({ response: 'Synthetic page [uncertain]' }));
    else { res.statusCode = 404; res.end('{}'); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  return { baseUrl: `http://127.0.0.1:${server.address().port}`, requests };
}
