import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { EASE_EDITORIAL } from './EditorialPrimitives';
import TechText from './bits/TechText';
import { lockPageScroll, resetPageScrollTop } from '../lib/scrollLock';

const IntroCurtain: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [scrollLocked, setScrollLocked] = useState<boolean>(() => visible);
  const [phase, setPhase] = useState<'logo' | 'stage'>('logo');
  const [progress, setProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const touchStartY = useRef<number | null>(null);

  const dismiss = useCallback(() => {
    setVisible(false);
  }, []);

  // Keep page + Lenis scroll completely locked until the curtain has finished exiting
  useEffect(() => {
    if (!scrollLocked) return;
    resetPageScrollTop();
    const unlockScroll = lockPageScroll();

    return () => {
      resetPageScrollTop();
      unlockScroll();
    };
  }, [scrollLocked]);

  // Safety fallback to ensure scroll unlocks right after the 1.05s exit transition
  useEffect(() => {
    if (visible || !scrollLocked) return;
    const safetyTimer = window.setTimeout(() => {
      setScrollLocked(false);
    }, 1200);
    return () => window.clearTimeout(safetyTimer);
  }, [visible, scrollLocked]);

  // Act 1: Craft the logo live in Figma (~2.35s), then dissolve into Act 2 (main stage)
  useEffect(() => {
    if (!visible) return;

    const phaseTimer = window.setTimeout(() => {
      setPhase('stage');
    }, 3300);

    return () => {
      window.clearTimeout(phaseTimer);
    };
  }, [visible]);

  // Act 2: Run the 0 -> 100 counter smoothly over ~2.4s once the main stage begins
  useEffect(() => {
    if (!visible || phase !== 'stage') return;

    const startTime = performance.now();
    const countDuration = 2400;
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
    };
  }, [visible, phase]);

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
        setScrollLocked(false);
      }}
    >
      {visible && (
        <motion.div
          key="intro-curtain"
          initial={{ y: 0 }}
          exit={{
            y: '-100%',
            transition: { duration: 1.05, ease: EASE_EDITORIAL },
          }}
          onClick={() => {
            if (isReady) dismiss();
          }}
          className={`fixed inset-0 z-[200] bg-[#FAFAFA] bg-architectural-grid flex flex-col justify-between p-6 sm:p-10 select-none ${
            isReady ? 'cursor-pointer' : ''
          }`}
        >
          {/* Top metadata bar — fades in on Act 2 */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={phase === 'stage' ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.85, ease: EASE_EDITORIAL }}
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

          {/* Center stage — Act 1 Logo Dissolve -> Act 2 Figma Selection Box */}
          <div className="flex-1 flex items-center justify-center relative">
            <AnimatePresence mode="wait">
              {phase === 'logo' ? (
                <motion.div
                  key="logo-prelude"
                  initial={{ opacity: 1 }}
                  exit={{
                    opacity: 0,
                    scale: 1.36,
                    filter: 'blur(14px)',
                    transition: { duration: 0.6, ease: EASE_EDITORIAL },
                  }}
                  className="relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center"
                >
                  {/* Figma bounding frame around the logo being crafted */}
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0, scaleY: 0, opacity: 0 }}
                    animate={{ scaleX: 1, scaleY: 1, opacity: 1 }}
                    transition={{ duration: 0.8, ease: EASE_EDITORIAL }}
                    className="pointer-events-none absolute -inset-3 origin-top-left border border-[#047857]/60"
                  >
                    <span className="absolute -top-1 -left-1 w-2 h-2 bg-white border border-[#047857]" />
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-white border border-[#047857]" />
                    <span className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border border-[#047857]" />
                    <span className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border border-[#047857]" />
                    {/* Live Figma dimension pill */}
                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-[4px] bg-[#047857] text-white font-mono text-[10px] leading-none whitespace-nowrap">
                      64 × 64
                    </span>
                  </motion.span>

                  {/* Live vector-crafted KC logo */}
                  <svg
                    viewBox="0 0 64 64"
                    fill="none"
                    className="w-full h-full overflow-visible drop-shadow-[0_18px_48px_rgba(4,120,87,0.2)]"
                    aria-label="Kent John Chavo logo"
                  >
                    {/* Beat 1: Emerald tile dragged open from top-left */}
                    <motion.rect
                      width="64"
                      height="64"
                      rx="15"
                      fill="#047857"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.8, ease: EASE_EDITORIAL }}
                      style={{ transformOrigin: '0px 0px' }}
                    />

                    {/* Beat 2: Chamfered K pillar vector trace + fill */}
                    <motion.path
                      d="M15 20L20 15H24V49H15V20Z"
                      fill="#FFFFFF"
                      stroke="#FFFFFF"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0, fillOpacity: 0, strokeOpacity: 1 }}
                      animate={{ pathLength: 1, fillOpacity: 1, strokeOpacity: 0 }}
                      transition={{
                        pathLength: { duration: 0.65, delay: 0.8, ease: EASE_EDITORIAL },
                        fillOpacity: { duration: 0.35, delay: 1.3, ease: EASE_EDITORIAL },
                        strokeOpacity: { duration: 0.2, delay: 1.6, ease: EASE_EDITORIAL },
                      }}
                    />

                    {/* Beat 3: Interlocking K / < / C chevron vector trace + fill */}
                    <motion.path
                      d="M25.5 32L39.5 15H50.5L37.5 30.2C36.6 31.2 36.6 32.8 37.5 33.8L50.5 49H39.5L25.5 32Z"
                      fill="#FFFFFF"
                      stroke="#FFFFFF"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0, fillOpacity: 0, strokeOpacity: 1 }}
                      animate={{ pathLength: 1, fillOpacity: 1, strokeOpacity: 0 }}
                      transition={{
                        pathLength: { duration: 0.75, delay: 1.45, ease: EASE_EDITORIAL },
                        fillOpacity: { duration: 0.35, delay: 2.0, ease: EASE_EDITORIAL },
                        strokeOpacity: { duration: 0.2, delay: 2.3, ease: EASE_EDITORIAL },
                      }}
                    />

                    {/* Beat 4: Mint focal dot placed inside the open C pocket */}
                    <motion.circle
                      cx="46.5"
                      cy="32"
                      r="4.5"
                      fill="#A7F3D0"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.45, delay: 2.25, ease: EASE_EDITORIAL }}
                      style={{ transformOrigin: '46.5px 32px' }}
                    />
                  </svg>

                  {/* Animated Figma cursor crafting each piece in sequence */}
                  <motion.span
                    aria-hidden="true"
                    initial={{ left: '-8%', top: '-8%', opacity: 0 }}
                    animate={{
                      left: ['-8%', '106%', '30%', '66%', '74%', '108%'],
                      top: ['-8%', '106%', '52%', '44%', '52%', '108%'],
                      opacity: [0, 1, 1, 1, 1, 1],
                    }}
                    transition={{
                      duration: 2.75,
                      times: [0, 0.28, 0.48, 0.7, 0.84, 1],
                      ease: EASE_EDITORIAL,
                    }}
                    className="pointer-events-none absolute z-20 -translate-x-1 -translate-y-1 flex items-start"
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.22)] shrink-0"
                    >
                      <path
                        d="M4.5 3.5L19.5 11.2L12.6 13.4L10.2 20.5L4.5 3.5Z"
                        fill="#047857"
                        stroke="#FFFFFF"
                        strokeWidth="1.75"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="mt-3.5 -ml-1 px-2 py-0.5 rounded-[5px] bg-[#047857] text-white font-mono text-[11px] leading-none ring-1 ring-white/85 shadow-xs">
                      Kent
                    </span>
                  </motion.span>
                </motion.div>
              ) : (
                <motion.div
                  key="main-stage"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35, ease: EASE_EDITORIAL }}
                  className="relative px-8 py-8 sm:px-14 sm:py-12"
                >
                  {/* Animated Figma selection bounding box dragged by cursor */}
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0, scaleY: 0, opacity: 0 }}
                    animate={{ scaleX: 1, scaleY: 1, opacity: 1 }}
                    transition={{ duration: 1.45, delay: 0.15, ease: EASE_EDITORIAL }}
                    className="pointer-events-none absolute inset-0 origin-top-left border-[1.5px] border-[#047857] bg-[#ECFDF5]/25"
                  >
                    <span className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-white border-[1.5px] border-[#047857]" />
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-white border-[1.5px] border-[#047857]" />
                    <span className="absolute -bottom-1 -left-1 w-2.5 h-2.5 bg-white border-[1.5px] border-[#047857]" />
                    <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-white border-[1.5px] border-[#047857]" />
                  </motion.span>

                  {/* Animated pointer cursor + Kent collaborator tag */}
                  <motion.span
                    aria-hidden="true"
                    initial={{ left: '0%', top: '0%', opacity: 0 }}
                    animate={{ left: '100%', top: '100%', opacity: 1 }}
                    transition={{ duration: 1.45, delay: 0.15, ease: EASE_EDITORIAL }}
                    className="pointer-events-none absolute z-20 -translate-x-1 -translate-y-1 flex items-start"
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.18)] shrink-0"
                    >
                      <path
                        d="M4.5 3.5L19.5 11.2L12.6 13.4L10.2 20.5L4.5 3.5Z"
                        fill="#047857"
                        stroke="#FFFFFF"
                        strokeWidth="1.75"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="mt-3.5 -ml-1 px-2 py-0.5 rounded-[5px] bg-[#047857] text-white font-mono text-[11px] leading-none shadow-xs">
                      Kent
                    </span>
                  </motion.span>

                  <div className="relative z-10 flex flex-col items-center text-center">
                    {/* Auto-animated single-pass Figma Tech Text display name */}
                    <span className="sr-only">Kent John Chavo</span>
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.85, delay: 0.25, ease: EASE_EDITORIAL }}
                      className="w-[min(80vw,640px)] h-[92px] sm:h-[118px] md:h-[136px]"
                    >
                      <TechText
                        text="Kent John Chavo"
                        fontFamily='"Instrument Sans", -apple-system, BlinkMacSystemFont, sans-serif'
                        fontWeight={500}
                        fontSize={66}
                        letterSpacing={-0.03}
                        color="#111111"
                        accentColor="#047857"
                        strokeColor="#047857"
                        align="center"
                        reveal="letter"
                        lineStyle="dashed"
                        dashLength={4.5}
                        dashGap={2.5}
                        strokeWidth={1.65}
                        specks={0}
                        selection={true}
                        labels={true}
                        figmaStyle={true}
                        sweep={true}
                        sweepOnce={true}
                        sweepDelay={0.3}
                        sweepDuration={1.85}
                        interactive={false}
                        draggable={false}
                        clickKick={false}
                      />
                    </motion.div>

                    {/* Drawn Deep Emerald rule */}
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 1.1, delay: 0.8, ease: EASE_EDITORIAL }}
                      className="w-24 h-[1.5px] bg-[#047857] my-4 origin-left"
                    />

                    {/* Masked italic serif subtitle */}
                    <div className="overflow-hidden">
                      <motion.p
                        initial={{ y: '110%' }}
                        animate={{ y: '0%' }}
                        transition={{ duration: 1.05, delay: 1.05, ease: EASE_EDITORIAL }}
                        className="font-serif italic text-xl sm:text-2xl text-[#047857]"
                      >
                        Developer × Creative
                      </motion.p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom progress bar, scroll prompt & tabular counter — fades in on Act 2 */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={phase === 'stage' ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
            className="space-y-3"
          >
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
                animate={phase === 'stage' ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 2.4, ease: EASE_EDITORIAL }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IntroCurtain;
