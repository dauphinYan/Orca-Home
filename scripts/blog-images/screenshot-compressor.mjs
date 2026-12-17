import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { blogContentRoot, projectRoot } from '../shared/project-paths.mjs';

export const TARGET_BYTES = 100 * 1024;

export const MAX_WIDTH = 1600;

export const MIN_WIDTH = 640;

export const QUALITY_STEPS = [85, 75, 65, 55];

export const blogImagesOutputRoot = path.join(projectRoot, 'public', '_blog-images');

export async function compressScreenshot(source) {
  const input = await readFile(source);

  const metadata = await sharp(input).metadata();

  if ((metadata.pages ?? 1) > 1) {
    throw new Error(`博客截图压缩不支持动画，请使用静态截图：${source}`);
  }

  const hash = createHash('sha256').update('blog-webp-v1').update(input).digest('hex').slice(0, 24);

  const filename = `${hash}.webp`;

  let width = Math.min(metadata.width, MAX_WIDTH);

  let result;

  while (true) {
    for (const quality of QUALITY_STEPS) {
      result = await sharp(input)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality, effort: 6 })
        .toBuffer();

      if (result.length <= TARGET_BYTES) {
        break;
      }
    }

    if (result.length <= TARGET_BYTES) {
      break;
    }

    if (width <= MIN_WIDTH) {
      throw new Error(`截图无法在宽度不低于 640px、质量不低于 55 的标准下压到 100KB，请拆分截图：${source}`);
    }

    width = Math.max(MIN_WIDTH, Math.floor(width * 0.8));
  }

  await mkdir(blogImagesOutputRoot, { recursive: true });
  await writeFile(path.join(blogImagesOutputRoot, filename), result);

  console.log(`[blog-images] ${path.relative(blogContentRoot, source)} → ${(result.length / 1024).toFixed(1)}KB (${width}px)`);

  return filename;
}
