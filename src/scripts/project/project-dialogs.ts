export class ProjectDialogs {
  private constructor() {
    this.bindTriggers();
    this.bindDialogs();
  }

  static mount(): ProjectDialogs | undefined {
    const triggers = document.querySelectorAll('[data-project-dialog]');

    if (triggers.length === 0) return undefined;

    return new ProjectDialogs();
  }

  private bindTriggers(): void {
    document.querySelectorAll<HTMLButtonElement>('[data-project-dialog]').forEach(button => {
      button.addEventListener('click', () => {
        const dialog = document.getElementById(button.dataset.projectDialog!) as HTMLDialogElement | null;

        dialog?.showModal();
      });
    });
  }

  private bindDialogs(): void {
    document.querySelectorAll<HTMLDialogElement>('.project-dialog').forEach(dialog => {
      dialog.querySelector<HTMLButtonElement>('.close-dialog')?.addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;

        const bounds = dialog.getBoundingClientRect();

        const outside = event.clientX < bounds.left
          || event.clientX > bounds.right
          || event.clientY < bounds.top
          || event.clientY > bounds.bottom;

        if (outside) dialog.close();
      });
    });
  }
}
