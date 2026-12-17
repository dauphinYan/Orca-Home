import path from 'node:path';
import sharp from 'sharp';
import { projectRoot } from '../shared/project-paths.mjs';

const destinationOverrides = new Map([
  ['src/assets/projects/sword-world/image.png', 'src/assets/projects/sword-world/architecture.webp'],
]);

const imageRules = [
  {
    name: 'lock-knock-gallery',
    match: rel => rel.startsWith('src/assets/projects/lock-knock/lock-knock-screenshot-'),
    extension: '.avif',
    label: 'AVIF',
    encode: (image, rel) => {
      const quality = rel.endsWith('-3.png') ? 78 : 70;

      return image.avif({ quality, effort: 8, chromaSubsampling: '4:4:4' }).toBuffer();
    },
  },
  {
    name: 'design-reference',
    match: rel => rel === 'public/reference.png',
    extension: '.webp',
    label: 'WebP Q94',
    encode: image => image.webp({ quality: 94, effort: 6, smartSubsample: true }).toBuffer(),
  },
  {
    name: 'default',
    match: () => true,
    extension: '.webp',
    label: '无损',
    verifyLossless: true,
    encode: image => image.webp({ lossless: true, effort: 6 }).toBuffer(),
  },
];

async function visiblePixels(input) {
  const pixels = await sharp(input).ensureAlpha().raw().toBuffer();

  // 全透明像素的 RGB 不影响显示，WebP 会将其归零。
  for (let offset = 0; offset < pixels.length; offset += 4) {
    if (pixels[offset + 3] === 0) {
      pixels.fill(0, offset, offset + 3);
    }
  }

  return pixels;
}

export function resolveImageRule(relativePath) {
  return imageRules.find(rule => rule.match(relativePath));
}

export function resolveDestination(source, relativePath, rule) {
  const override = destinationOverrides.get(relativePath);

  if (override) {
    return path.join(projectRoot, override);
  }

  return source.replace(/\.[^.]+$/, rule.extension);
}

export async function encodeWithRule(input, source, relativePath, rule) {
  let output = await rule.encode(sharp(input), relativePath);

  let mode = rule.label;

  if (rule.verifyLossless) {
    const originalPixels = await visiblePixels(input);

    const outputPixels = await visiblePixels(output);

    if (!originalPixels.equals(outputPixels)) {
      throw new Error(`无损验证失败：${source}`);
    }

    if (output.length >= input.length) {
      for (const quality of [90, 85, 80]) {
        output = await sharp(input).webp({ quality, effort: 6 }).toBuffer();
        mode = `有损 quality=${quality}`;

        if (output.length < input.length) {
          break;
        }
      }
    }
  }

  return { output, mode };
}
