import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { choosePostFile } from './post-path.mjs';
import { renderPostTemplate } from './post-template.mjs';
import { createPromptSession } from './prompt.mjs';

const session = createPromptSession();

async function main() {
  console.log('创建博客草稿（按 Ctrl+C 取消）');

  const title = await session.required('文章标题：');

  const { filename, slug } = await choosePostFile(session);

  const description = await session.ask('文章摘要（可留空）：');

  const tagsInput = await session.ask('标签（使用逗号分隔，可留空）：');

  const tags = tagsInput.split(/[,，]/).map(tag => tag.trim()).filter(Boolean);

  const content = renderPostTemplate({ title, description, tags });

  if (session.isCancelled()) {
    throw new Error('CANCELLED');
  }

  await mkdir(path.dirname(filename), { recursive: true });
  await writeFile(filename, content, { encoding: 'utf8', flag: 'wx' });

  console.log(`\n草稿已创建：${filename}`);
  console.log('填写正文后，将 draft 改为 false 即可发布。');
  console.log(`文章地址：/article/blog/${slug}/`);
}

try {
  await main();
} catch (error) {
  if (error.message === 'CANCELLED') {
    console.log('\n已取消，未生成文章。');
  } else {
    console.error(`创建失败：${error.message}`);
    process.exitCode = 1;
  }
} finally {
  session.close();
}
