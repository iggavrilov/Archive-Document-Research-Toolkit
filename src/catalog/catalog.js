import { mkdir } from 'node:fs/promises';
import { dirname, extname, resolve } from 'node:path';
import sharp from 'sharp';
import { imageExtensions } from '../inventory/scan.js';

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const encodedRelative = value => value.split('/').map(encodeURIComponent).join('/');

export async function createContactSheet(imagePaths, outputPath, { columns = 4, cellWidth = 280, cellHeight = 220 } = {}) {
  if (!Array.isArray(imagePaths) || imagePaths.length === 0) throw new Error('Provide at least one image');
  if (!Number.isInteger(columns) || columns < 1 || columns > 8) throw new Error('Columns must be between 1 and 8');
  const width = columns * cellWidth;
  const rows = Math.ceil(imagePaths.length / columns);
  const height = rows * cellHeight;
  const composites = [];
  for (let index = 0; index < imagePaths.length; index++) {
    const file = resolve(imagePaths[index]);
    if (!imageExtensions.has(extname(file).toLowerCase())) continue;
    const col = index % columns;
    const row = Math.floor(index / columns);
    const thumbnail = await sharp(file).rotate().resize(cellWidth - 16, cellHeight - 48, { fit: 'inside', withoutEnlargement: true }).png().toBuffer();
    const label = Buffer.from(`<svg width="${cellWidth - 16}" height="32"><rect width="100%" height="100%" fill="#f3f4f6"/><text x="6" y="21" font-size="12" font-family="sans-serif">${escapeHtml(file.split(/[\\/]/).at(-1).slice(0, 42))}</text></svg>`);
    composites.push({ input: thumbnail, left: col * cellWidth + 8, top: row * cellHeight + 8 });
    composites.push({ input: label, left: col * cellWidth + 8, top: row * cellHeight + cellHeight - 36 });
  }
  await mkdir(dirname(resolve(outputPath)), { recursive: true });
  await sharp({ create: { width, height, channels: 3, background: '#ffffff' } }).composite(composites).jpeg({ quality: 88 }).toFile(resolve(outputPath));
  return { outputPath: resolve(outputPath), imageCount: imagePaths.length, width, height };
}

export async function createHtmlCatalog(records, outputPath, { title = 'Archive document catalog' } = {}) {
  const cards = records.map(record => {
    const path = String(record.relativePath ?? '').replaceAll('\\', '/');
    const href = encodedRelative(path);
    const label = escapeHtml(path);
    const kind = escapeHtml(record.kind ?? 'document');
    const size = Number.isFinite(record.sizeBytes) ? `${record.sizeBytes.toLocaleString('en')} bytes` : '';
    const image = record.kind === 'image' ? `<img loading="lazy" src="${href}" alt="${label}">` : '';
    return `<article>${image}<a href="${href}">${label}</a><small>${kind} ${size}</small></article>`;
  }).join('\n');
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title><style>body{font:15px system-ui;margin:2rem;background:#f7f7f7}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:1rem}article{background:white;padding:1rem;border-radius:.5rem;overflow-wrap:anywhere}img{max-width:100%;max-height:220px;display:block;margin:0 auto 1rem}small{display:block;color:#555;margin-top:.5rem}</style><h1>${escapeHtml(title)}</h1><p>${records.length} inventoried files</p><main>${cards}</main></html>`;
  const output = resolve(outputPath);
  await mkdir(dirname(output), { recursive: true });
  const { writeFile } = await import('node:fs/promises');
  await writeFile(output, html, 'utf8');
  return { outputPath: output, recordCount: records.length };
}
