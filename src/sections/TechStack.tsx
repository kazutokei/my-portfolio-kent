import React, { useEffect, useRef, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'framer-motion';
import { techStackData } from '../data/portfolioData';
import { Reveal, SectionHeader } from '../components/EditorialPrimitives';
import { resolveUrl } from '../lib/utils';

/** Where all six rows fit on screen, so scrolling can light them up. Keep in step with the `pinned` variant in index.css. */
const PINNED = '((min-width: 1200px) and (min-height: 600px)), ((min-width: 768px) and (min-height: 840px))';

const COUNT = techStackData.length;
const pad = (n: number) => String(n).padStart(2, '0');

const TechStack: React.FC = () => {
  const [pinned, setPinned] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(PINNED).matches
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const query = window.matchMedia(PINNED);
    const update = () => setPinned(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setActiveIndex(Math.min(COUNT - 1, Math.max(0, Math.floor(latest * COUNT))));
  });

  return (
    <section
      id="stack"
      className="relative py-20 md:py-28 px-6 border-t border-[rgba(17,17,17,0.08)]"
    >
      <div className="max-w-6xl mx-auto">
        <div ref={trackRef} className="relative pinned:h-[230vh]">
          <div className="pinned:sticky pinned:top-20 pinned:flex pinned:h-[calc(100vh-104px)] pinned:max-h-[800px] pinned:flex-col">
            <Reveal>
              <SectionHeader
                title="Tech stack & tools"
                flush
                rightSlot={
                  <span className="hidden pinned:inline-flex items-center gap-2 font-mono text-xs text-[#737373]">
                    <span>Scroll to explore</span>
                    <span className="text-[#047857] tabular-nums">
                      {pad(activeIndex + 1)} / {pad(COUNT)}
                    </span>
                  </span>
                }
              />
            </Reveal>

            <div data-rows className="divide-y divide-[rgba(17,17,17,0.08)] pinned:flex pinned:min-h-0 pinned:flex-1 pinned:flex-col">
              {techStackData.map((category, idx) => {
                // Without room to hold the section in place, every row stays lit
                const lit = !pinned || idx === activeIndex;
                return (
                  <div
                    key={category.title}
                    data-lit={lit}
                    className="grid grid-cols-1 gap-4 py-6 md:grid-cols-[130px_1fr] lg:grid-cols-[170px_1fr] md:items-center md:gap-6 pinned:flex-1 pinned:py-1"
                  >
                    <h3
                      className={`text-[17px] font-medium leading-snug tracking-[-0.01em] transition-colors duration-300 ${
                        !lit ? 'text-[#737373]' : pinned ? 'text-[#047857]' : 'text-[#111111]'
                      }`}
                    >
                      {category.title}
                    </h3>
                    <ul className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 md:grid-cols-4 md:gap-y-3 one-line:grid-cols-8 one-line:gap-x-2">
                      {category.items.map(({ name, iconUrl, LucideIcon, level }) => (
                        <li key={name} className="flex min-w-0 items-center gap-2.5 one-line:gap-2">
                          <span
                            onContextMenu={(e) => e.preventDefault()}
                            className={`flex h-7 w-7 one-line:h-6 one-line:w-6 shrink-0 select-none items-center justify-center transition-opacity duration-300 ${
                              lit ? 'opacity-100' : 'opacity-40'
                            }`}
                          >
                            {iconUrl ? (
                              <img
                                src={resolveUrl(iconUrl)}
                                alt=""
                                draggable={false}
                                loading="lazy"
                                className="pointer-events-none h-full w-full object-contain"
                              />
                            ) : LucideIcon ? (
                              <LucideIcon className="h-5 w-5 text-[#047857]" />
                            ) : null}
                          </span>
                          <span className="min-w-0">
                            <span
                              className={`block text-[14px] one-line:text-[13px] font-medium leading-tight transition-colors duration-300 ${
                                lit ? 'text-[#111111]' : 'text-[#737373]'
                              }`}
                            >
                              {/* Lets names like CustomTkinter wrap between words */}
                              {name.replace(/([a-z])(Tk)/g, '$1\u200B$2')}
                            </span>
                            <span
                              className={`mt-0.5 block text-[12px] leading-tight transition-colors duration-300 ${
                                lit && level === 'primary' ? 'text-[#047857]' : 'text-[#737373]'
                              }`}
                            >
                              {level === 'primary' ? 'Primary' : 'Familiar'}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TechStack;
