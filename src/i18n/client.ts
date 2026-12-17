export type Language = 'zh-CN' | 'en';

export const LANGUAGE_CHANGE_EVENT = 'site:language-change';

export function currentLanguage(): Language {
  return document.documentElement.lang === 'en' ? 'en' : 'zh-CN';
}

export function localize(zh: string, en: string): string {
  return currentLanguage() === 'en' ? en : zh;
}

export function onLanguageChange(listener: (language: Language) => void): () => void {
  const handler = (event: Event) => {
    const language = (event as CustomEvent<{ language?: Language }>).detail?.language ?? currentLanguage();

    listener(language);
  };

  window.addEventListener(LANGUAGE_CHANGE_EVENT, handler);

  return () => window.removeEventListener(LANGUAGE_CHANGE_EVENT, handler);
}

export function dispatchLanguageChange(language: Language): void {
  window.dispatchEvent(new CustomEvent(LANGUAGE_CHANGE_EVENT, { detail: { language } }));
}
