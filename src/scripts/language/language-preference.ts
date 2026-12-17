import type { Language } from '@/i18n/client';

const STORAGE_KEY = 'orca-language';

const LEGACY_STORAGE_KEY = 'orca-home-language';

export function readLanguagePreference(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);

    return saved === 'en' ? 'en' : 'zh-CN';
  } catch {
    // Language switching also works when browser storage is unavailable.
    return 'zh-CN';
  }
}

export function writeLanguagePreference(language: Language): void {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Keep the current selection in memory.
  }
}
