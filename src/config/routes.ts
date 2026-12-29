export const routes = {
  home: '/',
  articles: '/article/',
  sourceReading: '/article/unreal-engine/source-reading/',
} as const;

export function blogPostPath(id: string): string {
  return `/article/blog/${id}/`;
}

export function homeSectionHref(section: string, onHome: boolean): string {
  return onHome ? `#${section}` : `/#${section}`;
}
