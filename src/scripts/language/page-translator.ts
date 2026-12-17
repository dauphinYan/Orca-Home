import { site } from '@/config/site';
import type { Language } from '@/i18n/client';

interface TextEntry {
  node: Text;
  zh: string;
  en: string;
}

interface AttributeEntry {
  element: Element;
  name: string;
  zh: string;
  en: string;
}

interface ExplicitTextEntry {
  element: HTMLElement;
  zh: string;
  en: string;
}

interface DateEntry {
  element: Element;
  zh: string | null;
  date: Date;
}

const TRANSLATABLE_ATTRIBUTES = ['aria-label', 'alt', 'title', 'content', 'placeholder'] as const;

export class PageTranslator {
  private readonly translations: Record<string, string>;

  private readonly chineseTitle: string;

  private readonly texts: TextEntry[];

  private readonly attributes: AttributeEntry[];

  private readonly explicitTexts: ExplicitTextEntry[];

  private readonly dates: DateEntry[];

  constructor(translations: Record<string, string>) {
    this.translations = translations;
    this.chineseTitle = document.title;
    this.texts = this.collectTexts();
    this.attributes = this.collectAttributes();
    this.explicitTexts = this.collectExplicitTexts();
    this.dates = this.collectDates();
  }

  apply(language: Language): void {
    const english = language === 'en';

    document.documentElement.lang = language;
    document.title = english ? (this.translations[this.chineseTitle] ?? this.chineseTitle) : this.chineseTitle;

    this.texts.forEach(({ node, zh, en }) => {
      node.data = english ? en : zh;
    });

    this.attributes.forEach(({ element, name, zh, en }) => {
      element.setAttribute(name, english ? en : zh);
    });

    this.explicitTexts.forEach(({ element, zh, en }) => {
      element.textContent = english ? en : zh;
    });

    this.dates.forEach(({ element, zh, date }) => {
      element.textContent = english
        ? date.toLocaleDateString(language, {
          timeZone: site.timeZone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        })
        : zh;
    });
  }

  private collectTexts(): TextEntry[] {
    const entries: TextEntry[] = [];

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

    while (walker.nextNode()) {
      const node = walker.currentNode as Text;

      if (node.parentElement?.closest('script, style, pre, code, [data-language-switch], [data-i18n-ignore], [data-i18n-en]')) {
        continue;
      }

      const original = node.data;

      const translation = this.translations[original.trim()];

      if (translation) {
        entries.push({ node, zh: original, en: original.replace(original.trim(), translation) });
      }
    }

    return entries;
  }

  private collectAttributes(): AttributeEntry[] {
    const entries: AttributeEntry[] = [];

    document.querySelectorAll('[aria-label], [alt], [title], [placeholder], meta[name="description"]').forEach(element => {
      if (element.closest('[data-i18n-ignore]')) return;

      for (const name of TRANSLATABLE_ATTRIBUTES) {
        const original = element.getAttribute(name);

        if (original && this.translations[original]) {
          entries.push({ element, name, zh: original, en: this.translations[original] });
        }
      }
    });

    return entries;
  }

  private collectExplicitTexts(): ExplicitTextEntry[] {
    return [...document.querySelectorAll<HTMLElement>('[data-i18n-en]')]
      .filter(element => !element.closest('[data-i18n-ignore]'))
      .map(element => ({ element, zh: element.textContent ?? '', en: element.dataset.i18nEn! }));
  }

  private collectDates(): DateEntry[] {
    return [...document.querySelectorAll('time[datetime]')]
      .filter(element => !element.closest('[data-i18n-ignore]'))
      .map(element => ({
        element,
        zh: element.textContent,
        date: new Date(element.getAttribute('datetime')!),
      }));
  }
}
