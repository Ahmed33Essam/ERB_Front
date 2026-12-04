import { useEffect, useRef, useState } from 'react';

// Counts up to a value. It also follows the value when it changes, which matters on pages where
// the numbers arrive from the API after the first render.
export function useAnimatedCounter(end, duration = 900) {
  const target = Number(end) || 0;
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const current = useRef(0);
  const frame = useRef(0);

  useEffect(() => {
    const from = current.current;
    cancelAnimationFrame(frame.current);
    if (from === target) {
      setCount(target);
      return undefined;
    }
    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(from + (target - from) * eased);
      current.current = value;
      setCount(value);
      if (progress < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [target, duration]);

  return { count, ref };
}
