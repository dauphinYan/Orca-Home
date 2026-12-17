import { site } from '@/config/site';
import { getPostUpdatedAt } from './dates';
import { comparePublishedDesc, type BlogPost } from './posts';
import { tagLabel } from './tags';

const sourceReadingTags = new Set(['源码解读', 'Source Reading']);

export function pickSourceReadingHighlights<T extends BlogPost>(articles: readonly T[], limit = 5): T[] {
  return [...articles]
    .sort((a, b) => getPostUpdatedAt(b).getTime() - getPostUpdatedAt(a).getTime())
    .slice(0, limit);
}

export function getSourceReadingTopics(post: BlogPost): string[] {
  return [...new Set(post.data.tags.map(tag => tag.trim()))]
    .filter(tag => tag && !sourceReadingTags.has(tag) && tag !== 'Unreal Engine');
}

export function sourceReadingSearchText(post: BlogPost): string {
  return [post.data.title, post.data.description, ...post.data.tags, ...post.data.tags.map(tagLabel)].join(' ');
}

export function buildSourceReadingSection<T extends BlogPost>(posts: readonly T[]) {
  const articles = posts
    .filter(post => !post.data.draft && post.data.tags.some(tag => sourceReadingTags.has(tag.trim())))
    .sort(comparePublishedDesc);

  const counts = new Map<string, number>();

  articles.forEach(post => {
    getSourceReadingTopics(post).forEach(tag => counts.set(tag, (counts.get(tag) ?? 0) + 1));
  });

  const topics = [...counts]
    .map(([tag, count]) => ({ tag, label: tagLabel(tag), count }))
    .sort((a, b) => a.label.localeCompare(b.label, site.locale));

  return {
    articles,
    topics,
    count: articles.length,
    latestPublishedAt: articles[0]?.data.publishedAt,
  };
}
