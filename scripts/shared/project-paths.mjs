import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const projectRoot = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));

export const blogContentRoot = path.join(projectRoot, 'src', 'content', 'blog');

export function toProjectRelative(file) {
  return path.relative(projectRoot, file).replaceAll('\\', '/');
}

export async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  const groups = await Promise.all(entries.map(entry => {
    const filename = path.join(directory, entry.name);

    return entry.isDirectory() ? listFiles(filename) : [filename];
  }));

  return groups.flat();
}
