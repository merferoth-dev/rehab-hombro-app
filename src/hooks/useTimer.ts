import { useCallback, useEffect, useRef, useState } from 'react';

interface UseTimerOptions {
  onComplete?: () => void;
}

interface UseTimerResult {
  secondsLeft: number;
  isRunning: boolean;
  progress: number; // 0 -> 1 as time elapses
  start: () => void;
  pause: () => void;
  reset: (newTotalSeconds?: number) => void;
}

/**
 * A countdown timer driven by wall-clock timestamps rather than naive tick counting.
 * This keeps it accurate even if the browser throttles timers in a backgrounded tab,
 * which matters a lot for a rehab app people may check while resting between exercises.
 */
export function useTimer(totalSeconds: number, { onComplete }: UseTimerOptions = {}): UseTimerResult {
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const endTimeRef = useRef<number | null>(null);
  const remainingAtPauseRef = useRef(totalSeconds);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const clear = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const tick = useCallback(() => {
    if (endTimeRef.current == null) return;
    const remainingMs = endTimeRef.current - Date.now();
    const remaining = Math.max(0, Math.ceil(remainingMs / 1000));
    setSecondsLeft(remaining);
    if (remainingMs <= 0) {
      clear();
      setIsRunning(false);
      onCompleteRef.current?.();
    }
  }, []);

  const start = useCallback(() => {
    if (isRunning) return;
    const remaining = remainingAtPauseRef.current;
    if (remaining <= 0) return;
    endTimeRef.current = Date.now() + remaining * 1000;
    setIsRunning(true);
    clear();
    intervalRef.current = setInterval(tick, 250);
  }, [isRunning, tick]);

  const pause = useCallback(() => {
    if (endTimeRef.current != null) {
      remainingAtPauseRef.current = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
    }
    clear();
    setIsRunning(false);
  }, []);

  const reset = useCallback((newTotalSeconds?: number) => {
    clear();
    const total = newTotalSeconds ?? totalSeconds;
    remainingAtPauseRef.current = total;
    endTimeRef.current = null;
    setSecondsLeft(total);
    setIsRunning(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    remainingAtPauseRef.current = totalSeconds;
    setSecondsLeft(totalSeconds);
    // Only reset the displayed time when the configured duration itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalSeconds]);

  useEffect(() => clear, []);

  const progress = totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0;

  return { secondsLeft, isRunning, progress, start, pause, reset };
}
