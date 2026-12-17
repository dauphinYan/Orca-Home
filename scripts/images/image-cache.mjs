import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { projectRoot } from '../shared/project-paths.mjs';

const defaultCachePath = path.join(projectRoot, '.astro', 'image-conversion.json');

export async function readImageCache(cachePath = defaultCachePath) {
  try {
    return JSON.parse(await readFile(cachePath, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error;

    return {};
  }
}

export async function writeImageCache(cache, cachePath = defaultCachePath) {
  await mkdir(path.dirname(cachePath), { recursive: true });
  await writeFile(cachePath, JSON.stringify(cache, null, 2));
}
