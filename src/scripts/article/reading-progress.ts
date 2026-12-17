import { createFrameScheduler } from '@/scripts/shared/frame-scheduler';
import { prefersReducedMotion } from '@/scripts/shared/media-preferences';

export class ReadingProgress {
  private readonly bar: HTMLElement;

  private constructor(bar: HTMLElement) {
    this.bar = bar;

    const scheduler = createFrameScheduler(() => this.update());

    this.update();
    window.addEventListener('scroll', scheduler.schedule, { passive: true });
    window.addEventListener('resize', scheduler.schedule, { passive: true });
  }

  static mount(): ReadingProgress | undefined {
    const bar = document.querySelector<HTMLElement>('[data-reading-progress]');

    if (!bar) return undefined;

    if (CSS.supports('animation-timeline', 'scroll()') || prefersReducedMotion()) {
      return undefined;
    }

    return new ReadingProgress(bar);
  }

  private update(): void {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

    this.bar.style.setProperty('--read-progress', progress.toFixed(4));
  }
}
