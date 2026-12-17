import { homeSectionHref, routes } from './routes';

export type NavigationKey = 'home' | 'projects' | 'articles' | 'about' | 'contact';

export interface NavigationItem {
  key: NavigationKey;
  label: string;
  englishLabel: string;
  section: string;
  path?: string;
}

export const navigationItems: readonly NavigationItem[] = [
  { key: 'home', label: '首页', englishLabel: 'Home', section: 'home' },
  { key: 'projects', label: '作品', englishLabel: 'Work', section: 'projects' },
  { key: 'articles', label: '文章', englishLabel: 'Blog', section: 'articles', path: routes.articles },
  { key: 'about', label: '关于', englishLabel: 'About', section: 'about' },
  { key: 'contact', label: '联系', englishLabel: 'Contact', section: 'contact' },
];

export function navigationHref(item: NavigationItem, onHome: boolean): string {
  return item.path ?? homeSectionHref(item.section, onHome);
}
