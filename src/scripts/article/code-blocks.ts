import { localize, onLanguageChange } from '@/i18n/client';

export class CodeBlocks {
  private constructor(blocks: HTMLElement[]) {
    this.enhance(blocks);
    onLanguageChange(() => this.updateLabels());
  }

  static mount(): CodeBlocks | undefined {
    const blocks = [...document.querySelectorAll<HTMLElement>('.article-body pre.astro-code')];

    if (blocks.length === 0) return undefined;

    return new CodeBlocks(blocks);
  }

  private enhance(blocks: HTMLElement[]): void {
    blocks.forEach((block, index) => {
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

  private updateLabels(): void {
    document.querySelectorAll<HTMLButtonElement>('.code-block-toggle').forEach(button => {
      const collapsed = button.getAttribute('aria-expanded') === 'false';

      button.textContent = collapsed ? localize('展开', 'Expand') : localize('收起', 'Collapse');
    });
  }
}
