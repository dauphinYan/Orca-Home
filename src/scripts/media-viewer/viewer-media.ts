import type { Size } from './viewer-transform';

function namespaceSvgIds(clone: SVGSVGElement): void {
  // SVG IDs and references must stay together and distinct from the inline diagram.
  const ids = [clone, ...clone.querySelectorAll('[id]')]
    .map(node => node.id)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  const references = new RegExp(`#(${ids.map(id => id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\w-])`, 'g');

  for (const node of [clone, ...clone.querySelectorAll('*')]) {
    for (const attribute of [...node.attributes]) {
      const value = attribute.name === 'id'
        ? `viewer-${attribute.value}`
        : attribute.value.replace(references, '#viewer-$1');

      node.setAttribute(attribute.name, value);
    }
  }

  clone.querySelectorAll('style').forEach(style => {
    style.textContent = style.textContent!.replace(references, '#viewer-$1');
  });
}

export function prepareViewerMedia(
  element: HTMLElement,
  content: HTMLElement,
  onImageLoad: (size: Size) => void,
): Size | undefined {
  const media = element.matches('img') ? element : element.querySelector('svg, img');

  if (!media) return undefined;

  const clone = media.cloneNode(true) as HTMLElement | SVGSVGElement;

  const diagram = element.closest<HTMLElement>('.mermaid-diagram');

  // Transparent images need an opaque surface; Mermaid keeps its rendered theme.
  content.style.backgroundColor = diagram ? getComputedStyle(diagram).backgroundColor : '';
  content.style.color = getComputedStyle(media).color;

  clone.removeAttribute('style');
  clone.removeAttribute('tabindex');
  clone.removeAttribute('role');
  clone.removeAttribute('data-media-preview');
  clone.removeAttribute('aria-haspopup');

  let mediaSize: Size = { width: 1, height: 1 };

  if (clone instanceof HTMLImageElement && media instanceof HTMLImageElement) {
    clone.removeAttribute('srcset');
    clone.removeAttribute('sizes');
    clone.src = media.currentSrc || media.src;
    clone.loading = 'eager';
    mediaSize = { width: media.naturalWidth || media.width || 1, height: media.naturalHeight || media.height || 1 };
    clone.addEventListener('load', () => {
      if (content.firstElementChild !== clone) return;

      onImageLoad({ width: clone.naturalWidth, height: clone.naturalHeight });
    }, { once: true });
  }

  if (clone instanceof SVGSVGElement) {
    const viewBox = clone.viewBox.baseVal;

    const bounds = media.getBoundingClientRect();

    mediaSize = { width: viewBox.width || bounds.width || 1, height: viewBox.height || bounds.height || 1 };
    clone.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    namespaceSvgIds(clone);
  }

  content.replaceChildren(clone);

  return mediaSize;
}
