export class SectionScrollSpy {
  private readonly links: HTMLAnchorElement[];

  private readonly observer: IntersectionObserver;

  private constructor(links: HTMLAnchorElement[]) {
    this.links = links;
    this.observer = new IntersectionObserver(
      entries => this.onIntersect(entries),
      { threshold: 0, rootMargin: '-10% 0px -65% 0px' },
    );

    this.observeSections();
  }

  static mount(): SectionScrollSpy | undefined {
    const links = [...document.querySelectorAll<HTMLAnchorElement>('.nav-inner > nav a[data-nav-section]')];

    if (links.length === 0) return undefined;

    return new SectionScrollSpy(links);
  }

  private observeSections(): void {
    this.links.forEach(link => {
      const section = document.getElementById(link.dataset.navSection!);

      if (section) this.observer.observe(section);
    });
  }

  private onIntersect(entries: IntersectionObserverEntry[]): void {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      this.links.forEach(link => {
        link.classList.toggle('active', link.dataset.navSection === entry.target.id);
      });
    });
  }
}
