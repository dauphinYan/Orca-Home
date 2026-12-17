import { localize } from '@/i18n/client';
import { enableMediaPreview } from './preview-trigger';
import { ViewerGestures } from './viewer-gestures';
import { prepareViewerMedia } from './viewer-media';
import { ViewerTransform } from './viewer-transform';

export class MediaViewer {
  private readonly dialog: HTMLDialogElement;

  private readonly content: HTMLElement;

  private readonly transform: ViewerTransform;

  private readonly gestures: ViewerGestures;

  private trigger: HTMLElement | undefined;

  private previousOverflow = '';

  private constructor(dialog: HTMLDialogElement) {
    this.dialog = dialog;

    const stage = dialog.querySelector<HTMLElement>('[data-viewer-stage]')!;

    this.content = dialog.querySelector<HTMLElement>('[data-viewer-content]')!;

    const zoomOutButton = dialog.querySelector<HTMLButtonElement>('[data-viewer-action="zoom-out"]')!;

    const zoomInButton = dialog.querySelector<HTMLButtonElement>('[data-viewer-action="zoom-in"]')!;

    const scaleOutput = dialog.querySelector<HTMLOutputElement>('[data-viewer-scale]')!;

    this.transform = new ViewerTransform(stage, this.content, zoomOutButton, zoomInButton, scaleOutput);
    this.gestures = new ViewerGestures(stage, this.transform, () => this.dialog.close());

    this.bind(zoomOutButton, zoomInButton);
  }

  static mount(): MediaViewer | undefined {
    const dialog = document.querySelector<HTMLDialogElement>('[data-media-viewer]');

    if (!dialog || dialog.dataset.initialized) return undefined;

    dialog.dataset.initialized = 'true';

    return new MediaViewer(dialog);
  }

  private bind(zoomOutButton: HTMLButtonElement, zoomInButton: HTMLButtonElement): void {
    document.querySelectorAll<HTMLElement>('.article-body img, .screenshot-button').forEach(element => {
      if (element.closest('.mermaid-diagram-canvas')) return;

      enableMediaPreview(element, element.getAttribute('alt') || element.querySelector('img')?.alt || localize('图片', 'Image'));
    });

    document.addEventListener('click', event => {
      const element = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-media-preview]') : null;

      if (!element || this.dialog.open) return;

      event.preventDefault();
      this.open(element);
    });

    document.addEventListener('keydown', event => {
      const element = event.target instanceof HTMLElement ? event.target : null;

      if (!this.dialog.open && element?.hasAttribute('data-media-preview') && !(element instanceof HTMLButtonElement) && ['Enter', ' '].includes(event.key)) {
        event.preventDefault();
        this.open(element);
      }

      if (!this.dialog.open || !['+', '=', '-', '0'].includes(event.key)) return;

      event.preventDefault();

      if (event.key === '0') {
        this.transform.reset();
      } else {
        this.transform.zoom(event.key === '-' ? 1 / ViewerTransform.STEP : ViewerTransform.STEP);
      }
    });

    this.dialog.querySelector<HTMLButtonElement>('[data-viewer-action="close"]')!.addEventListener('click', () => this.dialog.close());
    zoomOutButton.addEventListener('click', () => this.transform.zoom(1 / ViewerTransform.STEP));
    zoomInButton.addEventListener('click', () => this.transform.zoom(ViewerTransform.STEP));

    window.addEventListener('resize', () => {
      if (this.dialog.open) this.transform.reset();
    });

    this.dialog.addEventListener('click', event => {
      if (event.target === this.dialog) this.dialog.close();
    });

    this.dialog.addEventListener('close', () => {
      this.transform.cancel();
      this.gestures.release();
      document.documentElement.style.overflow = this.previousOverflow;
      this.content.replaceChildren();
      this.trigger?.focus({ preventScroll: true });
    });
  }

  private open(element: HTMLElement): void {
    const mediaSize = prepareViewerMedia(element, this.content, size => {
      this.transform.setMediaSize(size);
      this.transform.reset();
    });

    if (!mediaSize) return;

    this.trigger = element;
    this.transform.setMediaSize(mediaSize);
    this.previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    this.dialog.showModal();
    this.transform.reset();
  }
}
