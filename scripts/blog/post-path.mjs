import { lstat } from 'node:fs/promises';
import path from 'node:path';
import { blogContentRoot } from '../shared/project-paths.mjs';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/;

export async function choosePostFile(session) {
  while (true) {
    const input = await session.required('文件路径（例如 my-post 或 unreal-engine/study/my-post）：');

    const slug = input.replace(/\.md$/, '');

    if (!SLUG_PATTERN.test(slug)) {
      console.log('请使用英文小写字母、数字和短横线，以 / 分隔目录；不能使用绝对路径或 ..。');
      continue;
    }

    const filename = path.join(blogContentRoot, `${slug}.md`);

    const directories = slug.split('/').slice(0, -1);

    let directory = blogContentRoot;

    for (const segment of ['', ...directories]) {
      directory = path.join(directory, segment);

      try {
        const info = await lstat(directory);

        if (info.isSymbolicLink() || !info.isDirectory()) {
          throw new Error('博客路径必须使用普通目录，不能使用目录链接。');
        }
      } catch (error) {
        if (error.code !== 'ENOENT') {
          throw error;
        }
      }
    }

    try {
      await lstat(filename);
      console.log('该路径已存在，请换一个文件路径。');
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }

      return { filename, slug };
    }
  }
}
