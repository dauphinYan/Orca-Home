import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

export function comparePublishedDesc(a: BlogPost, b: BlogPost): number {
  return b.data.publishedAt.getTime() - a.data.publishedAt.getTime();
}

export async function getPublishedBlogPosts(): Promise<BlogPost[]> {
  return (await getCollection('blog', ({ data }) => !data.draft)).sort(comparePublishedDesc);
}
