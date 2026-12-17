export class ProjectGallery {
  private readonly track: HTMLElement;

  private constructor(track: HTMLElement, controls: HTMLButtonElement[]) {
    this.track = track;
    controls.forEach(button => {
      button.addEventListener('click', () => {
        const direction = Number(button.dataset.galleryDirection);

        this.track.scrollBy({ left: direction * this.track.clientWidth * 0.85 });
      });
    });
  }

  static mount(): ProjectGallery | undefined {
    const track = document.querySelector<HTMLElement>('.gallery-track');

    const controls = [...document.querySelectorAll<HTMLButtonElement>('[data-gallery-direction]')];

    if (!track || controls.length === 0) return undefined;

    return new ProjectGallery(track, controls);
  }
}
