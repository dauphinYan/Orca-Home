import type { BlogPost } from './posts';

export function tagLabel(tag: string): string {
  return tag.trim();
}

export function primaryTagLabel(post: BlogPost, fallback = 'DEVLOG'): string {
  return tagLabel(post.data.tags[0] ?? fallback);
}

export function joinTagLabels(tags: readonly string[], fallback: string): string {
  return tags.map(tagLabel).join(' / ') || fallback;
}
