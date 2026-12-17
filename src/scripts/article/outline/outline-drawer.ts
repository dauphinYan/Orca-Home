import { localize, onLanguageChange } from '@/i18n/client';

/** Switches the outline to a drawer when the article leaves too little room. */
export class OutlineDrawer {
  private readonly sidebar: HTMLElement;

  private readonly article: HTMLElement | null;

  private toggle: HTMLButtonElement | null;

  private constructor(sidebar: HTMLElement, withToggle: boolean) {
    this.sidebar = sidebar;
    this.article = document.querySelector<HTMLElement>('.blog-page');
    this.toggle = document.querySelector<HTMLButtonElement>('[data-article-sidebar-toggle="outline"]');

    if (withToggle && !this.toggle) {
      this.createToggle();
    }

    this.bindLayout();
    onLanguageChange(() => {
      if (this.toggle) {
        this.toggle.innerHTML = `<span aria-hidden="true">☰</span>${localize('大纲', 'Outline')}`;
      }

      this.updateLayout();
    });
  }

  static mount(sidebar: HTMLElement, withToggle: boolean): OutlineDrawer {
    return new OutlineDrawer(sidebar, withToggle);
  }

  private createToggle(): void {
    const actions = document.createElement('div');

    actions.className = 'article-mobile-actions';
    actions.dataset.articleMobileActions = '';

    const toggle = document.createElement('button');

    toggle.className = 'article-sidebar-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-controls', this.sidebar.id);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.dataset.articleSidebarToggle = 'outline';
    toggle.innerHTML = `<span aria-hidden="true">☰</span>${localize('大纲', 'Outline')}`;
    actions.append(toggle);
    document.body.append(actions);
    this.toggle = toggle;

    const close = () => {
      this.sidebar.classList.remove('is-mobile-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const isOpen = this.sidebar.classList.toggle('is-mobile-open');

      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    this.sidebar.addEventListener('click', event => {
      if (event.target instanceof HTMLAnchorElement) close();
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && this.sidebar.classList.contains('is-mobile-open')) {
        close();
        toggle.focus();
      }
    });

    document.addEventListener('click', event => {
      if (!this.sidebar.classList.contains('is-mobile-open')) return;

      const target = event.target;

      if (target instanceof Node && !this.sidebar.contains(target) && !actions.contains(target)) close();
    });
  }

  private bindLayout(): void {
    if (!this.article) return;

    this.updateLayout();
    window.addEventListener('resize', () => this.updateLayout());
    window.visualViewport?.addEventListener('resize', () => this.updateLayout());

    const observer = new ResizeObserver(() => this.updateLayout());

    observer.observe(this.article);
  }

  private updateLayout(): void {
    if (!this.article) return;

    this.sidebar.classList.remove('is-compact');

    const gap = this.article.getBoundingClientRect().left - this.sidebar.getBoundingClientRect().right;

    const compact = window.matchMedia('(max-width: 1500px)').matches || gap < 24;

    this.sidebar.classList.toggle('is-compact', compact);

    if (this.toggle) {
      this.toggle.hidden = this.sidebar.hidden;
    }

    if (!compact || this.sidebar.hidden) {
      this.sidebar.classList.remove('is-mobile-open');
      this.toggle?.setAttribute('aria-expanded', 'false');
    }

    document.querySelector('[data-article-mobile-actions]')?.classList.toggle(
      'has-compact-sidebar',
      compact && !this.sidebar.hidden,
    );
  }
}
