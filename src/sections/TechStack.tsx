import React, { useState, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from 'framer-motion';
import { techStackData } from '../data/portfolioData';
import {
  CornerFrame,
  EASE_EDITORIAL,
  Reveal,
  SectionHeader,
} from '../components/EditorialPrimitives';

const resolveUrl = (url?: string) => {
  if (!url) return '';
  return url.startsWith('/') ? `${import.meta.env.BASE_URL}${url.slice(1)}` : url;
};

const TechStack: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (window.innerWidth < 1024) return;
    const count = techStackData.length;
    const nextIdx = Math.min(count - 1, Math.max(0, Math.floor(latest * count)));
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const handleSelectCategory = (idx: number) => {
    setActiveIndex(idx);

    // On desktop, sync scroll position to the matching slice of the sticky track
    if (window.innerWidth >= 1024 && trackRef.current) {
      const rect = trackRef.current.getBoundingClientRect();
      const trackTop = window.scrollY + rect.top;
      const scrollableDistance = trackRef.current.offsetHeight - window.innerHeight;
      if (scrollableDistance > 0) {
        const count = techStackData.length;
        const targetProgress = (idx + 0.5) / count;
        window.scrollTo({
          top: trackTop + scrollableDistance * targetProgress,
          behavior: 'smooth',
        });
      }
    }
  };

  const currentCategory = techStackData[activeIndex];

  return (
    <section
      id="stack"
      className="relative py-20 md:py-28 px-6 border-t border-[rgba(17,17,17,0.08)]"
    >
      <div className="max-w-6xl mx-auto">
        {/* Scroll-driven sticky track on desktop; compact interactive layout on mobile */}
        <div
          ref={trackRef}
          className="relative lg:h-[260vh]"
        >
          <div className="lg:sticky lg:top-20">
            <Reveal>
              <SectionHeader
                index="04"
                subtitle="Capabilities"
                title="Tech stack & tools"
                rightSlot={
                  <span className="hidden lg:inline-flex items-center gap-2 font-mono text-xs text-[#737373]">
                    <span>Scroll to explore</span>
                    <span className="text-[#047857] tabular-nums">
                      {String(activeIndex + 1).padStart(2, '0')} / {String(techStackData.length).padStart(2, '0')}
                    </span>
                  </span>
                }
              />
            </Reveal>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left sidebar — Category list */}
              <div className="lg:col-span-4 space-y-3">
                <div
                  role="tablist"
                  aria-label="Skill categories"
                  className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0"
                >
                  {techStackData.map((category, idx) => {
                    const Icon = category.icon;
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={category.title}
                        role="tab"
                        aria-selected={isActive}
                        type="button"
                        onClick={() => handleSelectCategory(idx)}
                        className={`shrink-0 lg:shrink flex items-center justify-between gap-3 px-4 py-3 rounded-[10px] border text-left transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] ${
                          isActive
                            ? 'bg-[#047857] border-[#047857] text-white'
                            : 'bg-white border-[rgba(17,17,17,0.08)] text-[#111111] hover:bg-[#F4F4F5]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 stroke-[1.5] shrink-0 ${
                              isActive ? 'text-white' : 'text-[#525252]'
                            }`}
                          />
                          <span className="text-[14px] font-medium truncate">
                            {category.title}
                          </span>
                        </div>
                        <span
                          className={`font-mono text-xs tabular-nums shrink-0 ${
                            isActive ? 'text-white/80' : 'text-[#737373]'
                          }`}
                        >
                          {String(category.items.length).padStart(2, '0')}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Subtle scroll progress bar on desktop */}
                <div
                  aria-hidden="true"
                  className="hidden lg:block h-[2px] w-full bg-[rgba(17,17,17,0.08)] rounded-full overflow-hidden"
                >
                  <motion.div
                    className="h-full bg-[#047857] origin-left"
                    style={{ scaleX: scrollYProgress }}
                  />
                </div>
              </div>

              {/* Right bounded skill panel */}
              <div className="lg:col-span-8">
                <CornerFrame className="bg-white border border-[rgba(17,17,17,0.08)] p-6 sm:p-8 min-h-[340px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentCategory.title}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                    >
                      <div className="pb-5 mb-6 border-b border-[rgba(17,17,17,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h3 className="text-xl font-medium text-[#111111] tracking-[-0.01em]">
                            {currentCategory.title}
                          </h3>
                          <p className="text-[14px] text-[#525252] mt-1">
                            {currentCategory.description}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-[#047857] tabular-nums shrink-0">
                          {currentCategory.items.length} items
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {currentCategory.items.map((item) => {
                          const LucideIcon = item.LucideIcon;
                          const iconUrl = item.iconUrl;
                          const level = item.level;
                          const isPrimary = level === 'primary';

                          return level ? (
                            <div
                              key={item.name}
                              className="flex flex-col gap-2.5 p-3.5 rounded-[10px] bg-[#FAFAFA] border border-[rgba(17,17,17,0.08)] hover:border-[#047857]/40 transition-colors duration-150"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  onContextMenu={(e) => e.preventDefault()}
                                  className="w-8 h-8 rounded-[6px] bg-white border border-[rgba(17,17,17,0.06)] flex items-center justify-center shrink-0 p-1.5 select-none"
                                >
                                  {iconUrl ? (
                                    <img
                                      src={resolveUrl(iconUrl)}
                                      alt={item.name}
                                      draggable={false}
                                      className="pointer-events-none w-full h-full object-contain"
                                      loading="lazy"
                                    />
                                  ) : LucideIcon ? (
                                    <LucideIcon className="w-4 h-4 text-[#047857]" />
                                  ) : null}
                                </div>
                                <div className="flex flex-col min-w-0">
                                  <span className="text-[13px] font-medium text-[#111111] leading-snug truncate">
                                    {item.name}
                                  </span>
                                  <span
                                    className={`font-mono text-[10px] uppercase tracking-[0.06em] font-medium ${
                                      isPrimary ? 'text-[#047857]' : 'text-[#737373]'
                                    }`}
                                  >
                                    {isPrimary ? 'Primary' : 'Familiar'}
                                  </span>
                                </div>
                              </div>
                              <div
                                aria-hidden="true"
                                className="h-[3px] w-full rounded-full bg-[rgba(17,17,17,0.08)] overflow-hidden"
                              >
                                <motion.div
                                  initial={{ scaleX: 0 }}
                                  animate={{ scaleX: isPrimary ? 1 : 0.5 }}
                                  transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
                                  className={`h-full w-full origin-left rounded-full ${
                                    isPrimary ? 'bg-[#047857]' : 'bg-[#A3A3A3]'
                                  }`}
                                />
                              </div>
                            </div>
                          ) : (
                            <div
                              key={item.name}
                              className="flex items-center gap-3 p-3.5 rounded-[10px] bg-[#FAFAFA] border border-[rgba(17,17,17,0.08)] hover:border-[#047857]/40 transition-colors duration-150"
                            >
                              <div
                                onContextMenu={(e) => e.preventDefault()}
                                className="w-8 h-8 rounded-[6px] bg-white border border-[rgba(17,17,17,0.06)] flex items-center justify-center shrink-0 p-1.5 select-none"
                              >
                                {iconUrl ? (
                                  <img
                                    src={resolveUrl(iconUrl)}
                                    alt={item.name}
                                    draggable={false}
                                    className="pointer-events-none w-full h-full object-contain"
                                    loading="lazy"
                                  />
                                ) : LucideIcon ? (
                                  <LucideIcon className="w-4 h-4 text-[#047857]" />
                                ) : null}
                              </div>
                              <span className="text-[13px] font-medium text-[#111111] leading-snug">
                                {item.name}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </CornerFrame>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TechStack;
