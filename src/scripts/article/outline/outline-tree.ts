export interface TocNode {
  level: number;
  heading: HTMLElement;
  children: TocNode[];
}

export function assignHeadingIds(headings: readonly HTMLElement[]): void {
  const usedIds = new Set<string>();

  headings.forEach((heading, index) => {
    if (!heading.id) {
      const base = heading.textContent?.trim().toLowerCase().replace(/[^\w\u4e00-\u9fff]+/g, '-') || `section-${index + 1}`;

      let id = base;

      let suffix = 2;

      while (usedIds.has(id) || document.getElementById(id)) {
        id = `${base}-${suffix++}`;
      }

      heading.id = id;
    }

    usedIds.add(heading.id);
  });
}

export function buildOutlineTree(headings: readonly HTMLElement[]): TocNode[] {
  const root: { level: number; children: TocNode[] } = { level: 1, children: [] };

  const stack: Array<{ level: number; children: TocNode[] }> = [root];

  headings.forEach(heading => {
    const level = Number(heading.tagName.slice(1));

    while (stack.at(-1)!.level >= level) stack.pop();

    const node: TocNode = { level, heading, children: [] };

    stack.at(-1)!.children.push(node);
    stack.push(node);
  });

  return root.children;
}
