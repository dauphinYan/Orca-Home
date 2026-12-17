export interface FrameScheduler {
  schedule: () => void;
  cancel: () => void;
}

export function createFrameScheduler(callback: () => void): FrameScheduler {
  let frame = 0;

  const schedule = () => {
    if (frame) return;

    frame = requestAnimationFrame(() => {
      frame = 0;
      callback();
    });
  };

  const cancel = () => {
    if (!frame) return;

    cancelAnimationFrame(frame);
    frame = 0;
  };

  return { schedule, cancel };
}
