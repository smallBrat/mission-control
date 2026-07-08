import { useEffect, useState } from 'react';
import { CLOCK_UPDATE_INTERVAL_MS } from '@/src/constants/app';

/**
 * Returns a Date that ticks on an interval, isolating the timer effect from
 * presentation components.
 */
export const useClock = (intervalMs: number = CLOCK_UPDATE_INTERVAL_MS): Date => {
  const [time, setTime] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return time;
};
