import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { EASE_EDITORIAL } from './EditorialPrimitives';

const IntroCurtain: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const touchStartY = useRef<number | null>(null);

  const dismiss = useCallback(() => {
    setVisible(false);
  }, []);

  // Lock body scroll and run the 0 -> 100 counter smoothly over ~1.65s
  useEffect(() => {
    if (!visible) return;

    document.body.style.overflow = 'hidden';

    const startTime = performance.now();
    const countDuration = 1650;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / countDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setIsReady(true);
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = '';
    };
  }, [visible]);

  // Dismiss smoothly once the user starts scrolling (or presses Down/Space/Enter)
  useEffect(() => {
    if (!visible || !isReady) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 4) {
        dismiss();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchStartY.current === null) return;
      const currentY = e.touches[0]?.clientY ?? touchStartY.current;
      if (Math.abs(touchStartY.current - currentY) > 16) {
        dismiss();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'PageDown' ||
        e.key === ' ' ||
        e.key === 'Enter' ||
        e.key === 'Escape'
      ) {
        e.preventDefault();
        dismiss();
      }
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
  }, [visible, isReady, dismiss]);

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.body.style.overflow = '';
      }}
    >
      {visible && (
        <motion.div
          key="intro-curtain"
          initial={{ y: 0 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.85, ease: EASE_EDITORIAL },
          }}
          onClick={() => {
            if (isReady) dismiss();
          }}
          className={`fixed inset-0 z-[200] bg-[#FAFAFA] bg-architectural-grid flex flex-col justify-between p-6 sm:p-10 select-none ${
            isReady ? 'cursor-pointer' : ''
          }`}
        >
          {/* Top metadata bar */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
            className="flex items-center justify-between font-mono text-[11px] sm:text-xs text-[#737373]"
          >
            <span className="inline-flex items-center gap-2.5">
              <img
                src={`${import.meta.env.BASE_URL}kc-logo.svg`}
                alt=""
                aria-hidden="true"
                className="w-5 h-5 rounded-[5px]"
              />
              <span className="text-[#111111]">Portfolio · 2026</span>
            </span>
            <span>Cagayan de Oro, PH</span>
          </motion.div>

          {/* Center viewfinder stage */}
          <div className="flex-1 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
              className="relative px-8 py-8 sm:px-14 sm:py-12"
            >
              {/* Four Deep Emerald viewfinder corner brackets */}
              <motion.span
                initial={{ x: -14, y: -14, opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
                className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#047857]"
              />
              <motion.span
                initial={{ x: 14, y: -14, opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
                className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#047857]"
              />
              <motion.span
                initial={{ x: -14, y: 14, opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
                className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#047857]"
              />
              <motion.span
                initial={{ x: 14, y: 14, opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                transition={{ duration: 0.75, ease: EASE_EDITORIAL }}
                className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#047857]"
              />

              <div className="flex flex-col items-center text-center">
                {/* Masked display name */}
                <div className="overflow-hidden">
                  <motion.h1
                    initial={{ y: '105%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.85, delay: 0.2, ease: EASE_EDITORIAL }}
                    className="text-3xl sm:text-5xl md:text-6xl font-medium text-[#111111] tracking-[-0.03em] leading-[1.08]"
                  >
                    Kent John Chavo
                  </motion.h1>
                </div>

                {/* Drawn Deep Emerald rule */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.85, delay: 0.5, ease: EASE_EDITORIAL }}
                  className="w-24 h-[1.5px] bg-[#047857] my-4 origin-left"
                />

                {/* Masked italic serif subtitle */}
                <div className="overflow-hidden">
                  <motion.p
                    initial={{ y: '110%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.8, delay: 0.65, ease: EASE_EDITORIAL }}
                    className="font-serif italic text-xl sm:text-2xl text-[#047857]"
                  >
                    Developer × Creative
                  </motion.p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Bottom progress bar, scroll prompt & tabular counter */}
          <div className="space-y-3">
            <div className="flex items-end justify-between font-mono text-xs">
              <div className="min-h-[28px] flex items-center">
                <AnimatePresence mode="wait">
                  {isReady ? (
                    <motion.button
                      key="scroll-prompt"
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        dismiss();
                      }}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
                      className="inline-flex items-center gap-2 text-[#047857] font-medium cursor-pointer"
                    >
                      <span>Scroll to enter</span>
                      <ArrowDown className="w-3.5 h-3.5 stroke-[1.75]" />
                    </motion.button>
                  ) : (
                    <motion.span
                      key="loading-label"
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="text-[#737373]"
                    >
                      Loading workspace
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <span className="text-2xl sm:text-3xl font-medium text-[#111111] tabular-nums tracking-[-0.03em]">
                {String(progress).padStart(3, '0')}
                <span className="text-[#047857] text-sm ml-0.5">%</span>
              </span>
            </div>

            <div className="h-[2px] w-full bg-[rgba(17,17,17,0.08)] overflow-hidden">
              <motion.div
                className="h-full bg-[#047857] origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.65, ease: EASE_EDITORIAL }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IntroCurtain;
