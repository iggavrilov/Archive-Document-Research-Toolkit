import { mkdir, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';
import { sha256File } from '../integrity/sha256.js';

export async function preprocessImage(inputPath, outputPath, { quality = 95, sharpen = true } = {}) {
  const input = resolve(inputPath);
  const output = resolve(outputPath);
  if (input === output) throw new Error('Output path must differ from the original image');
  if (!Number.isInteger(quality) || quality < 50 || quality > 100) throw new Error('JPEG quality must be an integer from 50 to 100');
  const before = await sha256File(input);
  await mkdir(dirname(output), { recursive: true });
  let pipeline = sharp(input, { failOn: 'error' }).rotate().grayscale().normalize({ lower: 1, upper: 99 });
  if (sharpen) pipeline = pipeline.sharpen({ sigma: 1 });
  const info = await pipeline.jpeg({ quality, chromaSubsampling: '4:4:4' }).toFile(output);
  const after = await sha256File(input);
  if (before !== after) throw new Error('Original image changed during preprocessing');
  return { inputPath: input, outputPath: output, originalSha256: before, outputBytes: (await stat(output)).size, width: info.width, height: info.height };
}
