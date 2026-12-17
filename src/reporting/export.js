import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`;

export function toCsv(records, columns = undefined) {
  if (!Array.isArray(records)) throw new Error('CSV input must be an array');
  const keys = columns ?? [...new Set(records.flatMap(record => Object.keys(record)))];
  return [keys.map(quote).join(','), ...records.map(record => keys.map(key => quote(record[key])).join(','))].join('\r\n') + '\r\n';
}

export async function writeJson(filePath, data) {
  const output = resolve(filePath);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  return output;
}

export async function writeCsv(filePath, records, columns = undefined) {
  const output = resolve(filePath);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, toCsv(records, columns), 'utf8');
  return output;
}
