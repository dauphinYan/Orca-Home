import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { blogImageDelivery, remarkBlogImages } from './scripts/blog-images/index.mjs';
import { imagePipeline } from './scripts/images/image-pipeline.mjs';

const site = process.env.SITE_URL ?? 'https://dolphindream.cn';

const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site,
  base,
  integrations: [imagePipeline(), blogImageDelivery()],
  markdown: {
    processor: unified({
      remarkPlugins: [[remarkBlogImages, { base }], remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
    syntaxHighlight: {
      type: 'shiki',
      excludeLangs: ['mermaid', 'math'],
    },
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      defaultColor: false,
      langs: [
        'c', 'cpp', 'csharp', 'javascript', 'typescript', 'jsx', 'tsx',
        'html', 'css', 'json', 'yaml', 'toml', 'xml', 'markdown',
        'bash', 'powershell', 'python', 'java', 'go', 'rust', 'sql',
        'cmake', 'diff', 'dockerfile',
      ],
      langAlias: {
        'c++': 'cpp',
        'c#': 'csharp',
        cs: 'csharp',
        sh: 'bash',
        shell: 'bash',
        ps: 'powershell',
        pwsh: 'powershell',
        yml: 'yaml',
        md: 'markdown',
      },
    },
  },
});
