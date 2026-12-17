import { dispatchLanguageChange, type Language } from '@/i18n/client';
import { readLanguagePreference, writeLanguagePreference } from './language-preference';
import { PageTranslator } from './page-translator';

export class LanguageSwitch {
  private readonly button: HTMLButtonElement;

  private readonly translator: PageTranslator;

  private language: Language = 'zh-CN';

  private constructor(button: HTMLButtonElement, translations: Record<string, string>) {
    this.button = button;
    this.translator = new PageTranslator(translations);
  }

  static mount(): LanguageSwitch | undefined {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => LanguageSwitch.mount(), { once: true });

      return undefined;
    }

    const button = document.querySelector<HTMLButtonElement>('[data-language-switch]');

    if (!button) return undefined;

    const translations: Record<string, string> = JSON.parse(button.dataset.translations!);

    const instance = new LanguageSwitch(button, translations);

    instance.initialize();

    return instance;
  }

  private initialize(): void {
    if (readLanguagePreference() === 'en') {
      this.apply('en');
    }

    this.button.hidden = false;
    this.button.addEventListener('click', () => {
      const next: Language = this.language === 'en' ? 'zh-CN' : 'en';

      this.apply(next);
      writeLanguagePreference(next);
    });
  }

  private apply(next: Language): void {
    this.language = next;
    this.translator.apply(next);

    const english = next === 'en';

    this.button.lang = english ? 'zh-CN' : 'en';
    this.button.textContent = english ? '中' : 'En';
    this.button.setAttribute('aria-label', english ? '切换为中文' : 'Switch to English');
    this.button.title = english ? '切换为中文' : 'Switch to English';

    dispatchLanguageChange(next);
  }
}
