import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';
import {
  Code2,
  Layout,
  Palette,
  Layers,
  BookOpen,
  Compass,
  Bot,
  Film,
} from 'lucide-react';
import { EASE_EDITORIAL, Reveal } from '../components/EditorialPrimitives';
import ProcessFolder from '../components/bits/ProcessFolder';

const LEFT_PILLS = [
  { label: 'Full-Stack Dev', icon: Code2, color: '#047857', rotate: -5, offsetClass: 'lg:translate-x-2' },
  { label: 'UI/UX Design', icon: Layout, color: '#111111', rotate: 3.5, offsetClass: 'lg:-translate-x-2' },
  { label: 'Brand Identity', icon: Palette, color: '#D97706', rotate: -3.5, offsetClass: 'lg:translate-x-4' },
  { label: 'Video Editing', icon: Film, color: '#0F766E', rotate: 3, offsetClass: 'lg:translate-x-0' },
];

const RIGHT_PILLS = [
  { label: 'AI-Assisted Dev', icon: Bot, color: '#047857', rotate: 4.5, offsetClass: 'lg:-translate-x-2' },
  { label: 'Design Systems', icon: Layers, color: '#0F766E', rotate: -4, offsetClass: 'lg:translate-x-2' },
  { label: 'Research', icon: BookOpen, color: '#047857', rotate: 3.5, offsetClass: 'lg:-translate-x-4' },
  { label: 'Problem Solving', icon: Compass, color: '#111111', rotate: -3, offsetClass: 'lg:translate-x-0' },
];

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Discover',
    description:
      'Understanding user needs, real constraints, and goals to define the clearest architectural and visual direction.',
    tilt: -2.2,
    staggerClass: 'lg:mt-0',
  },
  {
    number: '02',
    title: 'Design & Build',
    description:
      'Turning insights into tactile interfaces, component systems, and clean full-stack code that feels effortless to use.',
    tilt: 1.8,
    staggerClass: 'lg:mt-5',
  },
  {
    number: '03',
    title: 'Deliver',
    description:
      'Polishing every detail, validating responsiveness and performance, and shipping dependable software built to last.',
    tilt: -1.4,
    staggerClass: 'lg:mt-1',
  },
];

const HIGHLIGHT_WORDS = 'deliver meaningful and lasting user experiences'.split(' ');

function EmeraldScrollWord({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = index / total;
  const end = Math.min((index + 1) / total, 1);
  const color = useTransform(progress, [start, end], ['#A1A1AA', '#047857']);

  return (
    <motion.span style={{ color }} className="inline-block">
      {word}
    </motion.span>
  );
}

type PillConfig = (typeof LEFT_PILLS)[number];

function ScrollPill({
  pill,
  side,
  index,
  progress,
}: {
  pill: PillConfig;
  side: 'left' | 'right';
  index: number;
  progress: MotionValue<number>;
}) {
  const Icon = pill.icon;
  // Stagger each pair cleanly across the scroll range [0.04, 0.92]
  const start = 0.04 + index * 0.16;
  const end = Math.min(start + 0.34, 0.95);

  const opacity = useTransform(progress, [start, end], [0, 1]);
  const x = useTransform(
    progress,
    [start, end],
    [side === 'left' ? -42 : 42, 0]
  );
  const y = useTransform(progress, [start, end], [14, 0]);
  const scale = useTransform(progress, [start, end], [0.92, 1]);

  return (
    <motion.div
      style={{ opacity, x, y, scale, rotate: pill.rotate }}
      whileHover={{ rotate: 0, y: -2 }}
      transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
      className={`inline-flex items-center gap-2.5 ${
        side === 'left' ? 'self-start' : 'self-end'
      } bg-white border border-[rgba(17,17,17,0.08)] rounded-full pl-2 pr-4 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.05)] ${pill.offsetClass}`}
    >
      <span
        className="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0"
        style={{ backgroundColor: pill.color }}
      >
        <Icon className="w-3.5 h-3.5 stroke-[1.75]" />
      </span>
      <span className="text-[13px] font-medium text-[#111111] whitespace-nowrap">
        {pill.label}
      </span>
    </motion.div>
  );
}

const Craft: React.FC = () => {
  const [isDesktop, setIsDesktop] = useState<boolean>(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const principlesRef = useRef<HTMLDivElement>(null);
  const processRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: principlesRef,
    offset: ['start end', 'end start'],
  });
  const { scrollYProgress: highlightProgress } = useScroll({
    target: principlesRef,
    offset: ['start 75%', 'center 45%'],
  });
  const { scrollYProgress: processScroll } = useScroll({
    target: processRef,
    offset: ['start 72%', 'end 88%'],
  });

  const leftFloatY = useTransform(scrollYProgress, [0, 1], [16, -16]);
  const rightFloatY = useTransform(scrollYProgress, [0, 1], [-16, 16]);

  // Handwriting eyebrow clip + continuous scroll-drawn weaving ribbon
  const principlesEyebrowClip = useTransform(
    highlightProgress,
    [0, 0.22],
    ['inset(0 100% 0 0)', 'inset(0 0% 0 0)']
  );
  const eyebrowClip = useTransform(
    processScroll,
    [0, 0.22],
    ['inset(0 100% 0 0)', 'inset(0 0% 0 0)']
  );
  const ribbonLength = useTransform(processScroll, [0.04, 0.86], [0, 1]);
  const ribbonOpacity = useTransform(processScroll, [0.01, 0.12], [0, 1]);

  return (
    <section
      id="craft"
      className="relative py-24 md:py-32 px-6 border-t border-[rgba(17,17,17,0.08)] overflow-x-clip"
    >
      <div className="max-w-6xl mx-auto space-y-28 md:space-y-36">
        {/* ── PART 1: MY PRINCIPLES + FLOATING TILTED PILLS ── */}
        <div ref={principlesRef} className="relative">
          <div className="flex flex-col items-center text-center">
            <motion.p
              style={isDesktop ? { clipPath: principlesEyebrowClip } : undefined}
              className="inline-block font-serif italic text-2xl sm:text-[26px] text-[#047857] mb-6"
            >
              What I Do Best
            </motion.p>
          </div>

          <div className="relative flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-10">
            {/* Left floating pills (desktop) */}
            {isDesktop && (
            <motion.div
              style={{ y: leftFloatY }}
              className="hidden lg:flex flex-col gap-5 shrink-0 w-[192px]"
            >
              {LEFT_PILLS.map((pill, idx) => (
                <ScrollPill
                  key={pill.label}
                  pill={pill}
                  side="left"
                  index={idx}
                  progress={highlightProgress}
                />
              ))}
            </motion.div>
            )}

            {/* Center editorial split-tone statement */}
            <Reveal className="max-w-2xl text-center px-2">
              <h2 className="text-[28px] sm:text-[36px] md:text-[42px] font-medium leading-[1.24] tracking-[-0.025em] text-[#111111]">
                I build digital products by combining clear engineering, research, visual craft, and practical problem-solving to{' '}
                <span>
                  {HIGHLIGHT_WORDS.map((word, idx) => (
                    <React.Fragment key={`${word}-${idx}`}>
                      <EmeraldScrollWord
                        word={word}
                        index={idx}
                        total={HIGHLIGHT_WORDS.length}
                        progress={highlightProgress}
                      />
                      {idx < HIGHLIGHT_WORDS.length - 1 && <span aria-hidden="true"> </span>}
                    </React.Fragment>
                  ))}
                </span>
              </h2>
            </Reveal>

            {/* Right floating pills (desktop) */}
            {isDesktop && (
            <motion.div
              style={{ y: rightFloatY }}
              className="hidden lg:flex flex-col items-end gap-5 shrink-0 w-[192px]"
            >
              {RIGHT_PILLS.map((pill, idx) => (
                <ScrollPill
                  key={pill.label}
                  pill={pill}
                  side="right"
                  index={idx}
                  progress={highlightProgress}
                />
              ))}
            </motion.div>
            )}

            {/* Compact pill wrap for mobile/tablet */}
            <div className="flex lg:hidden flex-wrap items-center justify-center gap-2.5 max-w-xl">
              {[...LEFT_PILLS, ...RIGHT_PILLS].map((pill) => {
                const Icon = pill.icon;
                return (
                  <div
                    key={pill.label}
                    className="inline-flex items-center gap-2 bg-white border border-[rgba(17,17,17,0.08)] rounded-full pl-1.5 pr-3.5 py-1.5 shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
                  >
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: pill.color }}
                    >
                      <Icon className="w-3 h-3 stroke-[1.75]" />
                    </span>
                    <span className="text-[12px] font-medium text-[#111111]">
                      {pill.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── PART 2: MY PROCESS — SCROLL-TRIGGERED CUSTOM FOLDER ── */}
        <div ref={processRef} className="relative lg:h-[195vh]">
          <div className="lg:sticky lg:top-24 flex flex-col items-center justify-center lg:min-h-[calc(100vh-7rem)] pb-8">
            <div className="text-center mb-8 md:mb-10">
              <motion.p
                style={isDesktop ? { clipPath: eyebrowClip } : undefined}
                className="inline-block font-serif italic text-2xl sm:text-[26px] text-[#047857] mb-2"
              >
                My Process
              </motion.p>
              <Reveal>
                <h2 className="text-3xl sm:text-4xl md:text-[48px] font-medium text-[#111111] tracking-[-0.025em] leading-[1.1]">
                  Here&apos;s how I work
                </h2>
              </Reveal>
            </div>

            <div className="relative w-full max-w-5xl mx-auto">
              {/* CONTINUOUS FULL-BLEED RIBBON (z-0 — threads smoothly behind the folder & cards, extending past screen edges) */}
              {isDesktop && (
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 1600 340"
                preserveAspectRatio="none"
                fill="none"
                style={{ opacity: ribbonOpacity }}
                className="hidden lg:block pointer-events-none absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 w-screen h-[360px] z-0 overflow-visible"
              >
                {/* Soft ribbon shadow */}
                <motion.path
                  d="M -100 225 C 90 225, 190 95, 340 135 C 470 170, 535 16, 650 18 C 770 20, 815 260, 945 316 C 1065 365, 1175 190, 1320 155 C 1455 122, 1550 150, 1700 105"
                  stroke="#047857"
                  strokeOpacity="0.12"
                  strokeWidth="22"
                  strokeLinecap="round"
                  transform="translate(0, 7)"
                  style={{ pathLength: ribbonLength }}
                />
                {/* Main Deep Emerald ribbon */}
                <motion.path
                  d="M -100 225 C 90 225, 190 95, 340 135 C 470 170, 535 16, 650 18 C 770 20, 815 260, 945 316 C 1065 365, 1175 190, 1320 155 C 1455 122, 1550 150, 1700 105"
                  stroke="#047857"
                  strokeWidth="16"
                  strokeLinecap="round"
                  style={{ pathLength: ribbonLength }}
                />
                {/* Subtle silk highlight thread */}
                <motion.path
                  d="M -100 225 C 90 225, 190 95, 340 135 C 470 170, 535 16, 650 18 C 770 20, 815 260, 945 316 C 1065 365, 1175 190, 1320 155 C 1455 122, 1550 150, 1700 105"
                  stroke="#A7F3D0"
                  strokeOpacity="0.5"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  style={{ pathLength: ribbonLength }}
                />
              </motion.svg>
              )}

              <div className="relative z-10">
                <ProcessFolder steps={PROCESS_STEPS} progress={processScroll} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Craft;
