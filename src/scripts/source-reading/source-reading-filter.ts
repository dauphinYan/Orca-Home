import { localize, onLanguageChange } from '@/i18n/client';

interface SourceCardEntry {
  element: HTMLElement;
  searchText: string;
  topics: string[];
}

function readSearchText(element: HTMLElement): string {
  return `${element.dataset.search ?? ''} ${element.textContent}`.toLocaleLowerCase();
}

export class SourceReadingFilter {
  private readonly root: HTMLElement;

  private readonly search: HTMLInputElement;

  private readonly buttons: HTMLButtonElement[];

  private readonly cards: SourceCardEntry[];

  private readonly results: HTMLElement;

  private readonly empty: HTMLElement;

  private selectedTopic = '';

  private constructor(root: HTMLElement) {
    this.root = root;
    this.search = root.querySelector<HTMLInputElement>('[data-source-search]')!;
    this.buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-source-topic]')];
    this.cards = [...root.querySelectorAll<HTMLElement>('[data-source-card]')].map(element => ({
      element,
      searchText: readSearchText(element),
      topics: JSON.parse(element.dataset.topics ?? '[]') as string[],
    }));
    this.results = root.querySelector<HTMLElement>('[data-source-results]')!;
    this.empty = root.querySelector<HTMLElement>('[data-source-empty]')!;

    this.bind();
    this.update();
  }

  static mount(): SourceReadingFilter | undefined {
    const root = document.querySelector<HTMLElement>('[data-source-reading]');

    if (!root) return undefined;

    return new SourceReadingFilter(root);
  }

  private bind(): void {
    this.search.addEventListener('input', () => this.update());

    onLanguageChange(() => {
      this.cards.forEach(card => {
        card.searchText = readSearchText(card.element);
      });
      this.update();
    });

    this.buttons.forEach(button => {
      button.addEventListener('click', () => {
        this.selectedTopic = button.dataset.sourceTopic ?? '';
        this.update();
      });
    });

    this.root.querySelector('[data-source-reset]')?.addEventListener('click', () => {
      this.search.value = '';
      this.selectedTopic = '';
      this.update();
      this.search.focus();
    });
  }

  private update(): void {
    const query = this.search.value.trim().toLocaleLowerCase();

    let visible = 0;

    this.cards.forEach(card => {
      const matches = card.searchText.includes(query)
        && (!this.selectedTopic || card.topics.includes(this.selectedTopic));

      if (card.element.hidden === matches) card.element.hidden = !matches;
      if (matches) visible += 1;
    });

    this.buttons.forEach(button => {
      const pressed = String(button.dataset.sourceTopic === this.selectedTopic);

      if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed);
    });

    const summary = query || this.selectedTopic
      ? localize(`找到 ${visible} 篇解读（共 ${this.cards.length} 篇）`, `${visible} of ${this.cards.length} articles found`)
      : localize(`已收录 ${this.cards.length} 篇解读`, `${this.cards.length} articles published`);

    if (this.results.textContent !== summary) this.results.textContent = summary;

    const hasResults = visible > 0;

    if (this.empty.hidden !== hasResults) this.empty.hidden = hasResults;
  }
}
