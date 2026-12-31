import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, useMotionValue } from 'framer-motion';
import Backdrop from './intro/Backdrop';
import BuildScene from './intro/BuildScene';
import Cursor from './intro/Cursor';
import LetterScene from './intro/LetterScene';
import LogoScene from './intro/LogoScene';
import Toolbar from './intro/Toolbar';
import { forgetStage } from './intro/stage';
import { AT, END } from './intro/timeline';
import { lockPageScroll, resetPageScrollTop } from '../lib/scrollLock';

const SKIP_DURATION = 0.7;
const IGNORED_KEYS = new Set(['Tab', 'Shift', 'Control', 'Alt', 'AltGraph', 'Meta']);

/** Dev only: `?introAt=2.5` freezes the intro on that second. */
const frozenAt = (): number | null => {
  if (!import.meta.env.DEV) return null;
  const at = new URLSearchParams(window.location.search).get('introAt');
  return at === null ? null : Number(at);
};

/** Coming back with the Back button goes straight to the page; a refresh plays the intro again. */
const cameBack = () => {
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  return entry?.type === 'back_forward';
};

/**
 * Tells the page behind which of its parts to hold back (see index.css):
 * "covered" none, as the intro still hides the whole page, "playing" all of them,
 * "landing" only what the intro still carries, "done" none.
 */
const setOpening = (state: 'covered' | 'playing' | 'landing' | 'done' | null) => {
  const { dataset } = document.documentElement;
  if (state === null) delete dataset.opening;
  else if (dataset.opening !== state) dataset.opening = state;
};

const IntroCurtain: React.FC = () => {
  const [stage, setStage] = useState<'playing' | 'skipping' | 'done'>(() =>
    typeof window === 'undefined' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    (frozenAt() === null && cameBack())
      ? 'done'
      : 'playing'
  );
  const clock = useMotionValue(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const done = stage === 'done';

  const skip = useCallback(() => {
    setStage((s) => (s === 'playing' ? 'skipping' : s));
  }, []);

  // Keep page + Lenis scroll locked until the intro is completely gone, holding
  // the scrollbar's space so nothing moves when it comes back
  useLayoutEffect(() => {
    if (done) return;
    const root = document.documentElement;
    root.style.setProperty('--scrollbar', `${window.innerWidth - root.clientWidth}px`);
    resetPageScrollTop();
    const unlockScroll = lockPageScroll();
    return () => {
      resetPageScrollTop();
      unlockScroll();
      root.style.removeProperty('--scrollbar');
    };
  }, [done]);

  // Before the first paint, so the page never shows early
  useLayoutEffect(() => {
    if (stage === 'playing') {
      forgetStage();
      setOpening('covered');
    }
    // The cover from index.html has done its job once the intro is here
    document.documentElement.classList.remove('intro-cover');
    if (stage === 'skipping') setOpening(null);
    if (stage === 'done' && document.documentElement.dataset.opening) setOpening('done');
  }, [stage]);

  // Run the clock
  useEffect(() => {
    if (stage !== 'playing') return;

    const onTime = (t: number) => {
      setOpening(t < AT.fly ? 'covered' : t < AT.page ? 'playing' : 'landing');
      if (skipRef.current) {
        const onLight = t >= AT.fly + 0.12;
        if (skipRef.current.hasAttribute('data-on-light') !== onLight) {
          skipRef.current.toggleAttribute('data-on-light', onLight);
        }
      }
    };
    const unsubscribe = clock.on('change', onTime);

    const frozen = frozenAt();
    if (frozen !== null) {
      clock.set(frozen);
      onTime(frozen);
      return unsubscribe;
    }

    clock.set(0);
    // The page behind can move while the intro plays: a resize, or its font arriving
    window.addEventListener('resize', forgetStage);
    document.fonts?.addEventListener('loadingdone', forgetStage);
    const controls = animate(clock, END, {
      duration: END,
      ease: 'linear',
      onComplete: () => setStage('done'),
    });
    return () => {
      window.removeEventListener('resize', forgetStage);
      document.fonts?.removeEventListener('loadingdone', forgetStage);
      controls.stop();
      unsubscribe();
    };
  }, [stage, clock]);

  // Skipping lifts the current frame away
  useEffect(() => {
    if (stage !== 'skipping' || !rootRef.current) return;
    const controls = animate(
      rootRef.current,
      { y: '-100%' },
      { duration: SKIP_DURATION, ease: [0.76, 0, 0.24, 1] }
    );
    const timer = window.setTimeout(() => setStage('done'), SKIP_DURATION * 1000);
    return () => {
      window.clearTimeout(timer);
      controls.stop();
    };
  }, [stage]);

  // Scroll, swipe or any plain key skips
  useEffect(() => {
    if (stage !== 'playing') return;
    let touchStartY: number | null = null;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 4) skip();
    };
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? null;
    };
    const handleTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY;
      if (touchStartY === null || y === undefined) return;
      if (Math.abs(touchStartY - y) > 16) skip();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (IGNORED_KEYS.has(e.key) || /^F\d+$/.test(e.key)) return;
      e.preventDefault();
      skip();
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [stage, skip]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      data-intro
      className="fixed inset-0 z-[200] select-none overflow-hidden"
    >
      <div aria-hidden="true" className="absolute inset-0">
        <Backdrop clock={clock} />
        <LogoScene clock={clock} />
        <LetterScene clock={clock} />
        <BuildScene clock={clock} />
        <Toolbar clock={clock} />
        <Cursor clock={clock} />
      </div>
      <button
        ref={skipRef}
        type="button"
        onClick={skip}
        className="absolute bottom-5 right-5 inline-flex h-11 cursor-pointer items-center rounded-[8px] bg-white px-5 text-[15px] font-medium text-[#064E3B] transition-[background-color,color,transform] duration-150 hover:bg-[#ECFDF5] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white data-[on-light]:bg-[#064E3B] data-[on-light]:text-white data-[on-light]:hover:bg-[#047857] data-[on-light]:focus-visible:outline-[#064E3B] sm:bottom-8 sm:right-8"
      >
        Skip
      </button>
    </div>
  );
};

export default IntroCurtain;
