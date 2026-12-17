import type { ViewerTransform } from './viewer-transform';

interface Point {
  x: number;
  y: number;
}

export class ViewerGestures {
  private readonly stage: HTMLElement;

  private readonly transform: ViewerTransform;

  private readonly onDismiss: () => void;

  private readonly pointers = new Map<number, Point>();

  private backgroundTap: { id: number; x: number; y: number } | undefined;

  private closeOnBackgroundClick = false;

  constructor(stage: HTMLElement, transform: ViewerTransform, onDismiss: () => void) {
    this.stage = stage;
    this.transform = transform;
    this.onDismiss = onDismiss;
    this.bind();
  }

  release(): void {
    for (const id of this.pointers.keys()) {
      if (this.stage.hasPointerCapture(id)) {
        this.stage.releasePointerCapture(id);
      }
    }

    this.pointers.clear();
    this.backgroundTap = undefined;
    this.closeOnBackgroundClick = false;
    this.stage.classList.remove('is-dragging');
  }

  private bind(): void {
    this.stage.addEventListener('wheel', event => {
      event.preventDefault();

      const bounds = this.stage.getBoundingClientRect();

      this.transform.zoom(
        Math.exp(-event.deltaY * 0.002),
        event.clientX - bounds.left - bounds.width / 2,
        event.clientY - bounds.top - bounds.height / 2,
      );
    }, { passive: false });

    this.stage.addEventListener('pointerdown', event => {
      this.closeOnBackgroundClick = false;

      if (event.button !== 0) return;

      event.preventDefault();
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      this.backgroundTap = this.pointers.size === 1 && event.target === this.stage
        ? { id: event.pointerId, x: event.clientX, y: event.clientY }
        : undefined;
      this.stage.setPointerCapture(event.pointerId);
      this.stage.classList.add('is-dragging');
    });

    this.stage.addEventListener('pointermove', event => this.onPointerMove(event));

    this.stage.addEventListener('pointerup', event => {
      const closeOnTap = this.backgroundTap?.id === event.pointerId
        && Math.hypot(event.clientX - this.backgroundTap.x, event.clientY - this.backgroundTap.y) <= 5;

      this.endPointer(event);
      this.closeOnBackgroundClick = closeOnTap;
    });

    this.stage.addEventListener('click', event => {
      if (!this.closeOnBackgroundClick) return;

      this.closeOnBackgroundClick = false;
      event.preventDefault();
      event.stopPropagation();
      // Keep the overlay in place until click so the tap cannot reach the article below.
      this.onDismiss();
    });

    this.stage.addEventListener('pointercancel', event => this.endPointer(event));
    this.stage.addEventListener('lostpointercapture', event => this.endPointer(event));
    this.stage.addEventListener('dblclick', () => this.transform.reset());
  }

  private onPointerMove(event: PointerEvent): void {
    const previous = this.pointers.get(event.pointerId);

    if (!previous) return;

    event.preventDefault();

    if (this.backgroundTap && Math.hypot(event.clientX - this.backgroundTap.x, event.clientY - this.backgroundTap.y) > 5) {
      this.backgroundTap = undefined;
    }

    const pair = [...this.pointers.values()].slice(0, 2);

    const next = { x: event.clientX, y: event.clientY };

    this.pointers.set(event.pointerId, next);

    if (pair.length === 1) {
      this.transform.pan(next.x - previous.x, next.y - previous.y);
      return;
    }

    if (pair.includes(previous)) {
      const nextPair = [...this.pointers.values()].slice(0, 2);

      const distance = Math.hypot(pair[1].x - pair[0].x, pair[1].y - pair[0].y);

      const nextDistance = Math.hypot(nextPair[1].x - nextPair[0].x, nextPair[1].y - nextPair[0].y);

      const center = { x: (pair[0].x + pair[1].x) / 2, y: (pair[0].y + pair[1].y) / 2 };

      const nextCenter = { x: (nextPair[0].x + nextPair[1].x) / 2, y: (nextPair[0].y + nextPair[1].y) / 2 };

      const bounds = this.stage.getBoundingClientRect();

      if (distance > 0 && nextDistance > 0) {
        this.transform.zoom(
          nextDistance / distance,
          center.x - bounds.left - bounds.width / 2,
          center.y - bounds.top - bounds.height / 2,
        );
      }

      this.transform.pan(nextCenter.x - center.x, nextCenter.y - center.y);
    }
  }

  private endPointer(event: PointerEvent): void {
    this.pointers.delete(event.pointerId);
    this.backgroundTap = undefined;
    this.stage.classList.toggle('is-dragging', this.pointers.size > 0);
  }
}
