import { useEffect, useRef, useState } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | POCKET` : 'POCKET: More food. Less budget stress.';
  }, [title]);
}

const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Smoothly counts a number towards its target. Skips the animation for reduced motion.
export function useCountUp(target, ms = 350) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (prefersReduced() || !Number.isFinite(target)) {
      setShown(target);
      from.current = target;
      return undefined;
    }
    const start = performance.now();
    const a = from.current;
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / ms);
      const eased = 1 - (1 - t) * (1 - t);
      const v = Math.round(a + (target - a) * eased);
      setShown(v);
      from.current = v;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return shown;
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
