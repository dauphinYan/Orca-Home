import { commonMessages } from './common';

export interface PageTranslationConfig {
  path: string;
  scope?: 'page' | 'section';
  messages: Record<string, string>;
}

const modules = import.meta.glob<{ default: PageTranslationConfig }>('./pages/*.ts', { eager: true });

const normalizePath = (path: string) => path.replace(/\/+$/, '') || '/';

const pageConfigs = new Map<string, Record<string, string>>();

const sectionConfigs = new Map<string, Record<string, string>>();

const registeredKeys = new Set<string>();

for (const { default: config } of Object.values(modules)) {
  const path = normalizePath(config.path);

  const scope = config.scope ?? 'page';

  const key = `${scope}:${path}`;

  if (registeredKeys.has(key)) {
    throw new Error(`Duplicate translation configuration: ${key}`);
  }

  registeredKeys.add(key);

  if (Object.keys(config.messages).length === 0) continue;

  const target = scope === 'section' ? sectionConfigs : pageConfigs;

  target.set(path, config.messages);
}

export function getPageTranslations(path: string): Record<string, string> | undefined {
  const pathname = normalizePath(path);

  const matchedSections = [...sectionConfigs.entries()]
    .filter(([prefix]) => prefix === '/' || pathname === prefix || pathname.startsWith(`${prefix}/`))
    .sort(([a], [b]) => a.length - b.length);

  const pageMessages = pageConfigs.get(pathname);

  if (matchedSections.length === 0 && !pageMessages) {
    return undefined;
  }

  const mergedSections = matchedSections.reduce<Record<string, string>>(
    (acc, [, messages]) => ({ ...acc, ...messages }),
    {},
  );

  return { ...commonMessages, ...mergedSections, ...pageMessages };
}
