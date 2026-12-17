import { localize } from '../i18n/client';
import { initArticleOutline, updateArticleOutlineLocale } from './article-outline';

/** Shared reader enhancements for long-form articles. */
export function initArticleReader() {
  initBackToTop();
  initCodeBlocks();
  initArticleOutline();
  initArticleFooterClearance();
  initReadingProgress();

  window.addEventListener('site:language-change', () => {
    document.querySelectorAll<HTMLButtonElement>('.code-block-toggle').forEach(button => {
      const collapsed = button.getAttribute('aria-expanded') === 'false';

      button.textContent = collapsed ? localize('展开', 'Expand') : localize('收起', 'Collapse');
    });

    updateArticleOutlineLocale();
  });
}

function initBackToTop() {
  const backToTop = document.querySelector('[data-back-to-top]');

  if (!(backToTop instanceof HTMLButtonElement)) return;

  const update = () => { backToTop.hidden = window.scrollY < window.innerHeight; };

  update();
  window.addEventListener('scroll', update, { passive: true });
  backToTop.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  });
}

function initCodeBlocks() {
  document.querySelectorAll<HTMLElement>('.article-body pre.astro-code').forEach((block, index) => {
    if (block.parentElement?.classList.contains('code-block-shell')) return;

    block.id ||= `code-block-${index + 1}`;

    const shell = document.createElement('div');

    shell.className = 'code-block-shell';
    block.before(shell);
    shell.append(block);

    const language = document.createElement('span');

    language.className = 'code-block-language';
    language.textContent = block.dataset.language && block.dataset.language !== 'plaintext'
      ? block.dataset.language
      : 'txt';
    shell.append(language);

    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'code-block-toggle';
    button.setAttribute('aria-controls', block.id);
    button.setAttribute('aria-expanded', 'true');
    button.textContent = localize('收起', 'Collapse');
    button.addEventListener('click', () => {
      const collapsed = block.classList.toggle('is-collapsed');

      button.setAttribute('aria-expanded', String(!collapsed));
      button.textContent = collapsed ? localize('展开', 'Expand') : localize('收起', 'Collapse');
    });
    shell.append(button);
  });
}

/** Keeps bottom floating controls above the footer's top border. */
function initArticleFooterClearance() {
  const footer = document.querySelector<HTMLElement>('.blog-footer');

  if (!footer) return;

  const actions = document.querySelector<HTMLElement>('[data-article-mobile-actions]');

  let frame = 0;

  let previousClearance = 0;

  const update = () => {
    frame = 0;

    const viewport = window.visualViewport;

    const viewportHeight = viewport?.height ?? window.innerHeight;

    const viewportBottom = (viewport?.offsetTop ?? 0) + viewportHeight;

    const footerBounds = footer.getBoundingClientRect();

    const actionsHeight = actions?.getBoundingClientRect().height ?? 0;

    // Limit footer avoidance to its height and keep the controls inside the visible viewport.
    const maxLift = Math.max(0, viewportHeight - actionsHeight - 36);

    const footerLift = Math.min(Math.max(0, viewportBottom - footerBounds.top), footerBounds.height, maxLift);

    const clearance = Math.max(0, window.innerHeight - viewportBottom) + footerLift;

    if (clearance !== previousClearance) {
      document.body.style.setProperty('--article-footer-clearance', `${clearance}px`);
      previousClearance = clearance;
    }
  };

  const scheduleUpdate = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.visualViewport?.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.visualViewport?.addEventListener('resize', scheduleUpdate);

  const observer = new ResizeObserver(scheduleUpdate);

  observer.observe(document.body);
  observer.observe(footer);
  if (actions) observer.observe(actions);
}

function initReadingProgress() {
  const bar = document.querySelector<HTMLElement>('[data-reading-progress]');

  if (!bar) return;

  if (CSS.supports('animation-timeline', 'scroll()') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  let frame = 0;

  const update = () => {
    frame = 0;

    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

    bar.style.setProperty('--read-progress', progress.toFixed(4));
  };

  const scheduleUpdate = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
}
