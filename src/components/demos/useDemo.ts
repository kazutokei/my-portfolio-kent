import { useCallback, useEffect, useRef, useState } from 'react';

/** A demo that is rushing past never starts, which keeps fast scrolling light. */
const SETTLE_MS = 200;
const SETTLED_PX = 100;

/**
 * Playback rules every project demo shares. A demo plays by itself only once at least
 * half of it has settled on screen, in a visible tab. `takeOver` hands it to the visitor until it
 * has scrolled fully off screen, when `reset` runs and autoplay takes it back.
 */
export function useDemo(reset: () => void) {
  const rootRef = useRef<HTMLDivElement>(null);
  const touchedRef = useRef(false);
  const [takenOver, setTakenOver] = useState(false);
  const [paused, setPaused] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [onScreen, setOnScreen] = useState(false);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let settle: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        clearTimeout(settle);
        if (entry.intersectionRatio >= 0.5) {
          let top = entry.boundingClientRect.top;
          const check = () => {
            const now = root.getBoundingClientRect().top;
            if (Math.abs(now - top) > SETTLED_PX) {
              top = now;
              settle = setTimeout(check, SETTLE_MS);
              return;
            }
            touchedRef.current = true;
            setOnScreen(true);
          };
          settle = setTimeout(check, SETTLE_MS);
          return;
        }
        setOnScreen(false);
        if (!entry.isIntersecting && touchedRef.current) {
          touchedRef.current = false;
          setTakenOver(false);
          reset();
        }
      },
      { threshold: [0, 0.5] }
    );
    observer.observe(root);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearTimeout(settle);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reset]);

  const takeOver = useCallback(() => {
    touchedRef.current = true;
    setTakenOver(true);
  }, []);

  const autoplaying = !takenOver && !paused;
  const togglePlay = () => {
    setPaused(autoplaying);
    if (!autoplaying) setTakenOver(false);
  };

  const visible = onScreen && tabVisible;
  return { rootRef, takenOver, autoplaying, visible, running: autoplaying && visible, takeOver, togglePlay };
}
