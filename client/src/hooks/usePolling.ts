import { useEffect, useRef } from 'react';

export const usePolling = (callback: () => void | Promise<void>, intervalMs: number, enabled: boolean) => {
  const savedCallback = useRef(callback);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    const tick = async () => {
      await savedCallback.current();
      if (enabled) {
        timerRef.current = window.setTimeout(tick, intervalMs);
      }
    };

    if (enabled) {
      timerRef.current = window.setTimeout(tick, intervalMs);
    }

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [enabled, intervalMs]);
};
