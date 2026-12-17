export function localDate(now = new Date()) {
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}

export function renderPostTemplate({ title, description, tags }) {
  return [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `publishedAt: ${localDate()}`,
    `tags: ${JSON.stringify(tags)}`,
    'draft: true',
    '---',
    '',
    '在这里写文章摘要或开场内容。',
    '',
    '## 小节标题',
    '',
    '在这里继续写正文。',
    '',
  ].join('\n');
}
