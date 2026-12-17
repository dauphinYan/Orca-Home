import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { blogImageRegistry } from './image-registry.mjs';
import { blogImagesOutputRoot } from './screenshot-compressor.mjs';

export function blogImageDelivery() {
  return {
    name: 'blog-image-delivery',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const destination = fileURLToPath(new URL('_blog-images/', dir));

        await mkdir(destination, { recursive: true });

        for (const image of blogImageRegistry.values()) {
          const filename = await image;

          await copyFile(path.join(blogImagesOutputRoot, filename), path.join(destination, filename));
        }
      },
    },
  };
}
