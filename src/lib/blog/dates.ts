import { relative, resolve } from 'node:path';
import { site } from '@/config/site';
import { getLastCommitDates } from '@/lib/git/file-history';
import type { BlogPost } from './posts';

const root = process.cwd();

const blogContentPathspec = 'src/content/blog';

const dateFormatter = new Intl.DateTimeFormat(site.locale, {
  timeZone: site.timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function getPostUpdatedAt(post: BlogPost): Date {
  if (!post.filePath) {
    return post.data.publishedAt;
  }

  const filePath = relative(root, resolve(root, post.filePath)).replaceAll('\\', '/');

  const modifiedAt = getLastCommitDates(blogContentPathspec).get(filePath);

  // New/untracked articles use their publication date, never the checkout time.
  return modifiedAt && modifiedAt > post.data.publishedAt ? modifiedAt : post.data.publishedAt;
}

export function formatPostDate(date: Date): string {
  return dateFormatter.format(date);
}

export function postHasUpdate(post: BlogPost): boolean {
  return formatPostDate(getPostUpdatedAt(post)) !== formatPostDate(post.data.publishedAt);
}

export function getLatestUpdatedAt(posts: readonly BlogPost[]): Date | undefined {
  return posts.reduce<Date | undefined>((latest, post) => {
    const updatedAt = getPostUpdatedAt(post);

    return !latest || updatedAt > latest ? updatedAt : latest;
  }, undefined);
}
