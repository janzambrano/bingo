import { useEffect, useRef } from 'react';
export const useAutoDraw = (enabled: boolean, seconds: number, paused: boolean, onDraw: () => void | Promise<void>) => {
  const onDrawRef = useRef(onDraw);

  useEffect(() => {
    onDrawRef.current = onDraw;
  }, [onDraw]);

  useEffect(() => {
    if (!enabled || paused) return undefined;
    let cancelled = false;
    let timer: number | undefined;
    const delayMs = Math.max(1, seconds) * 1000;
    const scheduleNext = () => {
      timer = window.setTimeout(async () => {
        await onDrawRef.current();
        if (!cancelled) scheduleNext();
      }, delayMs);
    };
    scheduleNext();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [enabled, paused, seconds]);
};
