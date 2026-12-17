import { createFrameScheduler, type FrameScheduler } from '@/scripts/shared/frame-scheduler';

export interface Size {
  width: number;
  height: number;
}

const MIN_SCALE = 0.25;

const MAX_SCALE = 8;

const ZOOM_STEP = 1.25;

const FIT_RATIO = 0.8;

export class ViewerTransform {
  static readonly STEP = ZOOM_STEP;

  private readonly stage: HTMLElement;

  private readonly content: HTMLElement;

  private readonly zoomOutButton: HTMLButtonElement;

  private readonly zoomInButton: HTMLButtonElement;

  private readonly scaleOutput: HTMLOutputElement;

  private readonly scheduler: FrameScheduler;

  private mediaSize: Size = { width: 1, height: 1 };

  private scale = 1;

  private offset = { x: 0, y: 0 };

  constructor(
    stage: HTMLElement,
    content: HTMLElement,
    zoomOutButton: HTMLButtonElement,
    zoomInButton: HTMLButtonElement,
    scaleOutput: HTMLOutputElement,
  ) {
    this.stage = stage;
    this.content = content;
    this.zoomOutButton = zoomOutButton;
    this.zoomInButton = zoomInButton;
    this.scaleOutput = scaleOutput;
    this.scheduler = createFrameScheduler(() => this.render());
  }

  setMediaSize(size: Size): void {
    this.mediaSize = size;
  }

  reset(): void {
    const fit = Math.min(
      this.stage.clientWidth * FIT_RATIO / this.mediaSize.width,
      this.stage.clientHeight * FIT_RATIO / this.mediaSize.height,
    );

    this.content.style.width = `${this.mediaSize.width * fit}px`;
    this.content.style.height = `${this.mediaSize.height * fit}px`;
    this.scale = 1;
    this.offset = { x: 0, y: 0 };
    this.render();
  }

  zoom(factor: number, x = 0, y = 0): void {
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, this.scale * factor));

    const ratio = next / this.scale;

    this.offset = {
      x: x - (x - this.offset.x) * ratio,
      y: y - (y - this.offset.y) * ratio,
    };
    this.scale = next;
    this.scheduleRender();
  }

  pan(dx: number, dy: number): void {
    this.offset.x += dx;
    this.offset.y += dy;
    this.scheduleRender();
  }

  scheduleRender(): void {
    this.scheduler.schedule();
  }

  cancel(): void {
    this.scheduler.cancel();
  }

  private render(): void {
    this.content.style.transform = `translate(${this.offset.x}px, ${this.offset.y}px) scale(${this.scale})`;

    const percentage = `${Math.round(this.scale * 100)}%`;

    if (this.scaleOutput.value !== percentage) {
      this.scaleOutput.value = percentage;
    }

    this.zoomOutButton.disabled = this.scale <= MIN_SCALE;
    this.zoomInButton.disabled = this.scale >= MAX_SCALE;
  }
}
