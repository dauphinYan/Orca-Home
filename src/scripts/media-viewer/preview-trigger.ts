import { localize } from '@/i18n/client';

/** Mark media as an accessible viewer trigger, including asynchronously rendered diagrams. */
export function enableMediaPreview(element: HTMLElement, label: string): void {
  element.dataset.mediaPreview = '';
  element.setAttribute('aria-label', localize(`放大查看：${label}`, `Enlarge: ${label}`));
  element.setAttribute('aria-haspopup', 'dialog');

  if (element instanceof HTMLButtonElement) return;

  element.tabIndex = 0;
  element.setAttribute('role', 'button');
}
