import { createFrameScheduler } from '@/scripts/shared/frame-scheduler';

/** Keeps bottom floating controls above the footer's top border. */
export class FooterClearance {
  private readonly footer: HTMLElement;

  private readonly actions: HTMLElement | null;

  private previousClearance = 0;

  private constructor(footer: HTMLElement) {
    this.footer = footer;
    this.actions = document.querySelector<HTMLElement>('[data-article-mobile-actions]');

    const scheduler = createFrameScheduler(() => this.update());

    this.update();
    window.addEventListener('scroll', scheduler.schedule, { passive: true });
    window.addEventListener('resize', scheduler.schedule);
    window.visualViewport?.addEventListener('scroll', scheduler.schedule, { passive: true });
    window.visualViewport?.addEventListener('resize', scheduler.schedule);

    const observer = new ResizeObserver(scheduler.schedule);

    observer.observe(document.body);
    observer.observe(footer);
    if (this.actions) observer.observe(this.actions);
  }

  static mount(): FooterClearance | undefined {
    const footer = document.querySelector<HTMLElement>('.blog-footer');

    if (!footer) return undefined;

    return new FooterClearance(footer);
  }

  private update(): void {
    const viewport = window.visualViewport;

    const viewportHeight = viewport?.height ?? window.innerHeight;

    const viewportBottom = (viewport?.offsetTop ?? 0) + viewportHeight;

    const footerBounds = this.footer.getBoundingClientRect();

    const actionsHeight = this.actions?.getBoundingClientRect().height ?? 0;

    // Limit footer avoidance to its height and keep the controls inside the visible viewport.
    const maxLift = Math.max(0, viewportHeight - actionsHeight - 36);

    const footerLift = Math.min(Math.max(0, viewportBottom - footerBounds.top), footerBounds.height, maxLift);

    const clearance = Math.max(0, window.innerHeight - viewportBottom) + footerLift;

    if (clearance !== this.previousClearance) {
      document.body.style.setProperty('--article-footer-clearance', `${clearance}px`);
      this.previousClearance = clearance;
    }
  }
}
