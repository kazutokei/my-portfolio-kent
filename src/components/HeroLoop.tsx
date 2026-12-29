import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useVelocity,
} from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { nextOffset } from '../lib/loopOffset';

const WORDS = ['Software', 'Graphic design', 'Video editing', 'Research'];
/** Enough sets to cover very wide screens while one of them slides out. */
const SETS = [0, 1, 2, 3, 4];

const Words: React.FC = () => (
  <>
    {WORDS.map((word) => (
      <span key={word} className="flex items-center whitespace-nowrap">
        {word}
        {/* The same corner square as the frames on the portrait and the email */}
        <span className="mx-7 h-2.5 w-2.5 border-2 border-[#047857] bg-white md:mx-10 md:h-3 md:w-3" />
      </span>
    ))}
  </>
);

/** What I do, drifting by at the bottom of the hero. It picks up speed while the page scrolls. */
const HeroLoop: React.FC = () => {
  const still = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  const width = useRef(0);
  const inView = useInView(ref);
  const [paused, setPaused] = useState(false);

  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollSpeed = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });

  useEffect(() => {
    const set = setRef.current;
    if (!set) return;
    const observer = new ResizeObserver(() => {
      width.current = set.getBoundingClientRect().width;
    });
    observer.observe(set);
    return () => observer.disconnect();
  }, [still]);

  useAnimationFrame((_, elapsed) => {
    if (still || paused || !inView) return;
    x.set(nextOffset(x.get(), elapsed, scrollSpeed.get(), width.current));
  });

  const Icon = paused ? Play : Pause;
  const text = 'font-medium leading-none tracking-[-0.03em] text-[#111111]';

  return (
    <div ref={ref} data-hero-loop className="group/loop relative -mx-6 overflow-hidden border-y border-[rgba(17,17,17,0.08)]">
      <p className="sr-only">{WORDS.join(', ')}</p>
      {still ? (
        <p aria-hidden="true" className={`mx-auto flex max-w-6xl flex-wrap justify-between gap-x-10 gap-y-3 px-6 py-5 text-[26px] md:py-7 md:text-[32px] lg:text-[40px] ${text}`}>
          {WORDS.map((word) => (
            <span key={word}>{word}</span>
          ))}
        </p>
      ) : (
        <>
          <motion.div aria-hidden="true" style={{ x }} className={`flex w-max select-none py-5 md:py-[22px] will-change-transform text-[34px] md:text-[52px] ${text}`}>
            {SETS.map((set) => (
              <div key={set} ref={set === 0 ? setRef : undefined} className="flex shrink-0">
                <Words />
              </div>
            ))}
          </motion.div>
          <button
            type="button"
            onClick={() => setPaused((was) => !was)}
            aria-label={paused ? 'Play moving text' : 'Pause moving text'}
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center opacity-0 transition-opacity duration-200 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#047857] group-hover/loop:opacity-100 pointer-coarse:opacity-100 md:right-4"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[rgba(17,17,17,0.12)] bg-white text-[#111111]">
              <Icon className="h-3 w-3 stroke-[2]" />
            </span>
          </button>
        </>
      )}
    </div>
  );
};

export default HeroLoop;
