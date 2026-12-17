import { prefersReducedMotion } from '@/scripts/shared/media-preferences';

export class MotionReveal {
  private readonly observer: IntersectionObserver;

  private constructor(targets: NodeListOf<Element>) {
    this.observer = new IntersectionObserver(
      entries => this.onIntersect(entries),
      { threshold: 0.15, rootMargin: '0px 0px -32px 0px' },
    );

    targets.forEach(element => this.observer.observe(element));
  }

  static mount(): MotionReveal | undefined {
    const targets = document.querySelectorAll('[data-motion-reveal]');

    if (targets.length === 0 || !('IntersectionObserver' in window) || prefersReducedMotion()) {
      return undefined;
    }

    return new MotionReveal(targets);
  }

  private onIntersect(entries: IntersectionObserverEntry[]): void {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      if (!entry.target.matches(':focus-within')) entry.target.classList.add('is-revealed');
      this.observer.unobserve(entry.target);
    }
  }
}
