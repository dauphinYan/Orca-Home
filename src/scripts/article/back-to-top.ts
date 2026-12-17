import { prefersReducedMotion } from '@/scripts/shared/media-preferences';

export class BackToTop {
  private readonly button: HTMLButtonElement;

  private constructor(button: HTMLButtonElement) {
    this.button = button;
    this.update();
    window.addEventListener('scroll', () => this.update(), { passive: true });
    this.button.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    });
  }

  static mount(): BackToTop | undefined {
    const button = document.querySelector('[data-back-to-top]');

    if (!(button instanceof HTMLButtonElement)) return undefined;

    return new BackToTop(button);
  }

  private update(): void {
    this.button.hidden = window.scrollY < window.innerHeight;
  }
}
