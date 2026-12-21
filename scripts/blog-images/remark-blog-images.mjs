import { stat } from 'node:fs/promises';
import path from 'node:path';
import { blogContentRoot } from '../shared/project-paths.mjs';
import { blogImageRegistry } from './image-registry.mjs';
import { compressScreenshot } from './screenshot-compressor.mjs';

export function remarkBlogImages({ base = '/' } = {}) {
  return async (tree, file) => {
    const filename = file.path || file.history?.[0];

    if (!filename || !path.resolve(filename).startsWith(`${blogContentRoot}${path.sep}`)) {
      return;
    }

    const definitions = new Map();

    const targets = new Set();

    function walk(node) {
      if (node.type === 'definition') {
        definitions.set(node.identifier, node);
      }

      if (node.type === 'image') {
        targets.add(node);
      }

      for (const child of node.children ?? []) {
        walk(child);
      }
    }

    walk(tree);

    function references(node) {
      if (node.type === 'imageReference' && definitions.has(node.identifier)) {
        targets.add(definitions.get(node.identifier));
      }

      for (const child of node.children ?? []) {
        references(child);
      }
    }

    references(tree);

    for (const node of targets) {
      const url = node.url;

      if (/^(?:file:|[a-z]:[\\/]|\\\\)/i.test(url)) {
        throw new Error(`图片使用了本机绝对路径，发布后无法显示，请复制到文章旁并使用相对路径：${url}`);
      }

      if (/^(?:https?:|data:|\/)/i.test(url)) {
        continue;
      }

      if (/^[a-z][a-z\d+.-]*:/i.test(url)) {
        throw new Error(`不支持的博客图片地址：${url}`);
      }

      const source = path.resolve(path.dirname(filename), decodeURIComponent(url).replaceAll('\\', '/'));

      if (!source.startsWith(`${blogContentRoot}${path.sep}`)) {
        throw new Error(`请将博客图片放在 src/content/blog 内：${url}`);
      }

      const info = await stat(source);

      // 交给 Astro 原生处理，保留矢量图和明暗主题样式。
      if (path.extname(source).toLowerCase() === '.svg') {
        continue;
      }

      const key = `${source}:${info.mtimeMs}:${info.size}`;

      if (!blogImageRegistry.has(key)) {
        blogImageRegistry.set(key, compressScreenshot(source));
      }

      const output = await blogImageRegistry.get(key);

      node.url = `${base.replace(/\/$/, '')}/_blog-images/${output}`;
    }
  };
}
