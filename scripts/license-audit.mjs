import { readFile } from 'node:fs/promises';

const allowed = new Set(['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', '0BSD', 'CC-BY-4.0', 'Zlib', 'MPL-2.0', 'BlueOak-1.0.0', 'Unlicense', 'LGPL-3.0-or-later']);
const lock = JSON.parse(await readFile(new URL('../package-lock.json', import.meta.url), 'utf8'));
const packages = Object.entries(lock.packages)
  .filter(([name]) => name.startsWith('node_modules/'))
  .map(([name, pkg]) => ({ name: name.slice('node_modules/'.length), version: pkg.version ?? 'unknown', license: typeof pkg.license === 'string' ? pkg.license : pkg.license?.type ?? 'UNKNOWN' }))
  .sort((a, b) => a.name.localeCompare(b.name));
const invalid = packages.filter(pkg => !pkg.license.split(' AND ').every(part => allowed.has(part.trim())));
console.log(JSON.stringify({ packageCount: packages.length, packages, unapprovedLicenses: invalid }, null, 2));
if (invalid.length) process.exitCode = 1;
