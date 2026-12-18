export function frameLoop(
  render: (now: number) => void,
  continuous: () => boolean,
): { wake: () => void; pause: () => void; resume: () => void } {
  let id: number | null = null;
  let paused = false;

  const tick = (now: number): void => {
    id = null; // cleared before render so wake() during render schedules exactly one frame
    render(now);
    if (!paused && id === null && continuous()) id = requestAnimationFrame(tick);
  };

  const wake = (): void => {
    if (!paused && id === null) id = requestAnimationFrame(tick);
  };

  const pause = (): void => {
    paused = true;
    if (id !== null) cancelAnimationFrame(id);
    id = null;
  };

  const resume = (): void => {
    paused = false;
    wake();
  };

  return { wake, pause, resume };
}
