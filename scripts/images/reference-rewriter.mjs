import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { listFiles, projectRoot } from '../shared/project-paths.mjs';

export async function rewriteImageReferences(replacements) {
  if (replacements.size === 0) return;

  const textFiles = (await listFiles(path.join(projectRoot, 'src')))
    .filter(filename => /\.(astro|ts|js|css|md|mdx|json)$/i.test(filename));

  for (const filename of textFiles) {
    const original = await readFile(filename, 'utf8');

    let updated = original;

    for (const [source, destination] of replacements) {
      const relativeSource = path.relative(path.dirname(filename), path.join(projectRoot, source)).replaceAll('\\', '/');

      const relativeDestination = path.relative(path.dirname(filename), path.join(projectRoot, destination)).replaceAll('\\', '/');

      const sourceUrl = relativeSource.startsWith('.') ? relativeSource : `./${relativeSource}`;

      const destinationUrl = relativeDestination.startsWith('.') ? relativeDestination : `./${relativeDestination}`;

      updated = updated.replaceAll(sourceUrl, destinationUrl);

      if (source.startsWith('src/')) {
        updated = updated.replaceAll(`@/${source.slice(4)}`, `@/${destination.slice(4)}`);
      }

      if (source.startsWith('public/')) {
        updated = updated.replaceAll(`/${source.slice(7)}`, `/${destination.slice(7)}`);
      }
    }

    if (updated !== original) {
      await writeFile(filename, updated);
    }
  }
}
