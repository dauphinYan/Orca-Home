import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listFiles, projectRoot, toProjectRelative } from '../shared/project-paths.mjs';
import { readImageCache, writeImageCache } from './image-cache.mjs';
import { encodeWithRule, resolveDestination, resolveImageRule } from './image-rules.mjs';
import { rewriteImageReferences } from './reference-rewriter.mjs';

export async function convertImages() {
  const cache = await readImageCache();

  const sources = (await Promise.all(
    ['src/assets', 'public'].map(directory => listFiles(path.join(projectRoot, directory))),
  )).flat();

  const replacements = new Map();

  let totalBefore = 0;

  let totalAfter = 0;

  for (const source of sources.filter(filename => /\.(png|jpe?g)$/i.test(filename))) {
    const input = await readFile(source);

    const relative = toProjectRelative(source);

    const rule = resolveImageRule(relative);

    const destination = resolveDestination(source, relative, rule);

    const fingerprint = createHash('sha256').update('images-v2').update(input).digest('hex');

    let outputExists = false;

    try {
      outputExists = (await readFile(destination)).length > 0;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }

    if (cache[relative]?.fingerprint === fingerprint) {
      if (cache[relative].failed) continue;

      if (outputExists) {
        replacements.set(relative, toProjectRelative(destination));
        continue;
      }
    }

    let encoded;

    try {
      encoded = await encodeWithRule(input, source, relative, rule);
    } catch (error) {
      console.error(`跳过无法解码的图片：${source} (${error.message})`);
      cache[relative] = { fingerprint, failed: true };
      continue;
    }

    await writeFile(destination, encoded.output);
    cache[relative] = { fingerprint };

    // 使用完整相对路径，避免误改其他目录中的同名图片。
    replacements.set(relative, toProjectRelative(destination));

    totalBefore += input.length;
    totalAfter += encoded.output.length;

    console.log(`${relative}: ${(input.length / 1024).toFixed(1)} → ${(encoded.output.length / 1024).toFixed(1)} KiB (${encoded.mode})`);
  }

  await rewriteImageReferences(replacements);
  await writeImageCache(cache);

  if (totalBefore) {
    console.log(`合计：${(totalBefore / 1024).toFixed(1)} → ${(totalAfter / 1024).toFixed(1)} KiB；无损版本已通过像素验证。`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await convertImages();
}
