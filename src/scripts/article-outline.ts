import { localize } from '../i18n/client';

let outlineObserver: IntersectionObserver | undefined;

interface TocNode {
  level: number;
  heading: HTMLElement;
  children: TocNode[];
}

function setBranchExpanded(item: HTMLLIElement, expanded: boolean) {
  const button = item.querySelector<HTMLButtonElement>(':scope > .article-toc-branch');

  if (!button) return;

  if (button.getAttribute('aria-expanded') === String(expanded)) return;

  const children = item.querySelector<HTMLElement>(':scope > .article-toc-children');

  item.classList.toggle('is-collapsed', !expanded);
  button.setAttribute('aria-expanded', String(expanded));

  if (children) children.inert = !expanded;
}

function updateBranchAriaLabel(button: HTMLButtonElement, headingText: string) {
  button.setAttribute(
    'aria-label',
    localize(`展开或收起${headingText}`, `Expand or collapse ${headingText}`),
  );
}

/** Updates localized labels in the outline and toggle button without resetting branch state. */
export function updateArticleOutlineLocale() {
  const toggle = document.querySelector('[data-article-sidebar-toggle="outline"]');

  if (toggle) toggle.innerHTML = `<span aria-hidden="true">☰</span>${localize('大纲', 'Outline')}`;

  document.querySelectorAll<HTMLButtonElement>('.article-toc-branch').forEach(button => {
    const title = button.parentElement?.querySelector<HTMLAnchorElement>(':scope > a')?.textContent ?? '';

    updateBranchAriaLabel(button, title);
  });
}

/** Initializes the article outline tree, active heading tracking, and compact drawer layout. */
export function initArticleOutline() {
  outlineObserver?.disconnect();

  const toc = document.querySelector<HTMLElement>('[data-article-sidebar="outline"]');

  const tocList = toc?.querySelector<HTMLElement>('[data-article-toc-list]');

  const headings = [...document.querySelectorAll<HTMLElement>('.article-body:not([hidden]) :is(h2, h3, h4)')];

  tocList?.replaceChildren();

  if (toc) toc.hidden = headings.length === 0;

  if (!toc || !tocList || headings.length === 0) {
    initArticleSidebarLayout();
    return;
  }

  const usedIds = new Set<string>();

  const root: { level: number; children: TocNode[] } = { level: 1, children: [] };

  const stack: Array<{ level: number; children: TocNode[] }> = [root];

  headings.forEach((heading, index) => {
    if (!heading.id) {
      const base = heading.textContent?.trim().toLowerCase().replace(/[^\w\u4e00-\u9fff]+/g, '-') || `section-${index + 1}`;

      let id = base;

      let suffix = 2;

      while (usedIds.has(id) || document.getElementById(id)) id = `${base}-${suffix++}`;

      heading.id = id;
    }

    usedIds.add(heading.id);

    const level = Number(heading.tagName.slice(1));

    while (stack.at(-1)!.level >= level) stack.pop();

    const node: TocNode = { level, heading, children: [] };

    stack.at(-1)!.children.push(node);
    stack.push(node);
  });

  const renderNodes = (nodes: TocNode[]) => {
    const list = document.createElement('ul');

    nodes.forEach(node => {
      const item = document.createElement('li');

      const link = document.createElement('a');

      link.href = `#${node.heading.id}`;
      link.textContent = node.heading.textContent;
      link.dataset.tocTarget = node.heading.id;
      item.append(link);

      if (node.children.length > 0) {
        const branch = document.createElement('button');

        branch.type = 'button';
        branch.className = 'article-toc-branch';
        updateBranchAriaLabel(branch, node.heading.textContent ?? '');
        branch.addEventListener('click', event => {
          event.preventDefault();
          event.stopPropagation();

          const expanded = item.classList.contains('is-collapsed');

          branch.dataset.manualState = expanded ? 'expanded' : 'collapsed';
          setBranchExpanded(item, expanded);
        });

        const children = document.createElement('div');

        children.className = 'article-toc-children';
        children.append(renderNodes(node.children));

        item.prepend(branch);
        item.append(children);
        setBranchExpanded(item, false);
      }

      list.append(item);
    });

    return list;
  };

  tocList.append(renderNodes(root.children));
  toc.hidden = false;
  initArticleSidebarToggle(toc);
  initArticleSidebarLayout();

  const links = [...toc.querySelectorAll<HTMLAnchorElement>('[data-toc-target]')];

  const branchItems = [...toc.querySelectorAll<HTMLLIElement>('li:has(> .article-toc-branch)')];

  const revealActivePath = (heading: Element) => {
    const activeLink = links.find(link => link.dataset.tocTarget === heading.id);

    const activePath = new Set<HTMLLIElement>();

    let item = activeLink?.closest('li');

    while (item instanceof HTMLLIElement) {
      if (item.querySelector(':scope > .article-toc-branch')) activePath.add(item);

      item = item.parentElement?.closest('li');
    }

    branchItems.forEach(branch => {
      const button = branch.querySelector<HTMLButtonElement>(':scope > .article-toc-branch');

      if (!button) return;

      if (activePath.has(branch)) setBranchExpanded(branch, true);
      else if (button.dataset.manualState !== 'expanded') setBranchExpanded(branch, false);
    });
  };

  const observer = new IntersectionObserver(entries => {
    const active = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];

    if (!active) return;

    links.forEach(link => link.classList.toggle('is-active', link.dataset.tocTarget === active.target.id));
    revealActivePath(active.target);
  }, { rootMargin: '-15% 0px -70%' });

  headings.forEach(heading => observer.observe(heading));
  outlineObserver = observer;
}

/** Switches the outline to a drawer when the article leaves too little room. */
function initArticleSidebarLayout() {
  const article = document.querySelector<HTMLElement>('.blog-page');

  const sidebar = document.querySelector<HTMLElement>('[data-article-sidebar="outline"]');

  if (!article || !sidebar) return;

  const update = () => {
    sidebar.classList.remove('is-compact');

    const gap = article.getBoundingClientRect().left - sidebar.getBoundingClientRect().right;

    const compact = window.matchMedia('(max-width: 1500px)').matches || gap < 24;

    sidebar.classList.toggle('is-compact', compact);

    const toggle = document.querySelector<HTMLButtonElement>('[data-article-sidebar-toggle="outline"]');

    if (toggle) toggle.hidden = sidebar.hidden;

    if (!compact || sidebar.hidden) {
      sidebar.classList.remove('is-mobile-open');
      toggle?.setAttribute('aria-expanded', 'false');
    }

    document.querySelector('[data-article-mobile-actions]')?.classList.toggle('has-compact-sidebar', compact && !sidebar.hidden);
  };

  update();
  window.addEventListener('resize', update);
  window.visualViewport?.addEventListener('resize', update);
  window.addEventListener('site:language-change', update);

  const observer = new ResizeObserver(update);

  observer.observe(article);
}

function initArticleSidebarToggle(sidebar: HTMLElement) {
  if (document.querySelector('[data-article-sidebar-toggle="outline"]')) return;

  const actions = document.createElement('div');

  actions.className = 'article-mobile-actions';
  actions.dataset.articleMobileActions = '';

  const toggle = document.createElement('button');

  toggle.className = 'article-sidebar-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-controls', sidebar.id);
  toggle.setAttribute('aria-expanded', 'false');
  toggle.dataset.articleSidebarToggle = 'outline';
  toggle.innerHTML = `<span aria-hidden="true">☰</span>${localize('大纲', 'Outline')}`;
  actions.append(toggle);
  document.body.append(actions);

  const close = () => {
    sidebar.classList.remove('is-mobile-open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', () => {
    const isOpen = sidebar.classList.toggle('is-mobile-open');

    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  sidebar.addEventListener('click', event => {
    if (event.target instanceof HTMLAnchorElement) close();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && sidebar.classList.contains('is-mobile-open')) {
      close();
      toggle.focus();
    }
  });

  document.addEventListener('click', event => {
    if (!sidebar.classList.contains('is-mobile-open')) return;

    const target = event.target;

    if (target instanceof Node && !sidebar.contains(target) && !actions.contains(target)) close();
  });
}
