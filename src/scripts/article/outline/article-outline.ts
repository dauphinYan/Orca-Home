import { localize, onLanguageChange } from '@/i18n/client';
import { OutlineDrawer } from './outline-drawer';
import { assignHeadingIds, buildOutlineTree, type TocNode } from './outline-tree';

function setBranchExpanded(item: HTMLLIElement, expanded: boolean): void {
  const button = item.querySelector<HTMLButtonElement>(':scope > .article-toc-branch');

  if (!button || button.getAttribute('aria-expanded') === String(expanded)) return;

  const children = item.querySelector<HTMLElement>(':scope > .article-toc-children');

  item.classList.toggle('is-collapsed', !expanded);
  button.setAttribute('aria-expanded', String(expanded));

  if (children) children.inert = !expanded;
}

function updateBranchAriaLabel(button: HTMLButtonElement, headingText: string): void {
  button.setAttribute(
    'aria-label',
    localize(`展开或收起${headingText}`, `Expand or collapse ${headingText}`),
  );
}

/** Builds the article outline tree, active heading tracking, and compact drawer layout. */
export class ArticleOutline {
  private readonly toc: HTMLElement;

  private readonly tocList: HTMLElement;

  private constructor(toc: HTMLElement, tocList: HTMLElement, headings: HTMLElement[]) {
    this.toc = toc;
    this.tocList = tocList;

    assignHeadingIds(headings);
    const tree = buildOutlineTree(headings);

    this.tocList.append(this.renderNodes(tree));
    this.toc.hidden = false;
    OutlineDrawer.mount(this.toc, true);
    this.observeHeadings(headings);
    onLanguageChange(() => this.updateLocale());
  }

  static mount(): ArticleOutline | undefined {
    const toc = document.querySelector<HTMLElement>('[data-article-sidebar="outline"]');

    const tocList = toc?.querySelector<HTMLElement>('[data-article-toc-list]');

    const headings = [...document.querySelectorAll<HTMLElement>('.article-body:not([hidden]) :is(h2, h3, h4)')];

    tocList?.replaceChildren();

    if (toc) toc.hidden = headings.length === 0;

    if (!toc || !tocList || headings.length === 0) {
      if (toc) OutlineDrawer.mount(toc, false);
      return undefined;
    }

    return new ArticleOutline(toc, tocList, headings);
  }

  private renderNodes(nodes: readonly TocNode[]): HTMLUListElement {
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
        children.append(this.renderNodes(node.children));

        item.prepend(branch);
        item.append(children);
        setBranchExpanded(item, false);
      }

      list.append(item);
    });

    return list;
  }

  private observeHeadings(headings: readonly HTMLElement[]): void {
    const links = [...this.toc.querySelectorAll<HTMLAnchorElement>('[data-toc-target]')];

    const branchItems = [...this.toc.querySelectorAll<HTMLLIElement>('li:has(> .article-toc-branch)')];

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
  }

  private updateLocale(): void {
    this.toc.querySelectorAll<HTMLButtonElement>('.article-toc-branch').forEach(button => {
      const title = button.parentElement?.querySelector<HTMLAnchorElement>(':scope > a')?.textContent ?? '';

      updateBranchAriaLabel(button, title);
    });
  }
}
