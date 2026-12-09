import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { Play, X, Check, ArrowUpRight, ArrowDown } from 'lucide-react';
import { projectsData } from '../data/portfolioData';
import type { Project } from '../data/portfolioData';
import {
  CornerFrame,
  EASE_EDITORIAL,
  Reveal,
  SectionHeader,
} from '../components/EditorialPrimitives';
import DriftWall from '../components/bits/DriftWall';
import type { DriftWallItem } from '../components/bits/DriftWall';
import { lockPageScroll } from '../lib/scrollLock';

const resolveUrl = (url?: string) => {
  if (!url) return '';
  return url.startsWith('/') ? `${import.meta.env.BASE_URL}${url.slice(1)}` : url;
};

const OptimizedImage = ({
  src,
  alt,
  className,
  loading = 'lazy',
  ...props
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
} & React.ImgHTMLAttributes<HTMLImageElement>) => {
  const isLocal = src.startsWith('/');
  const isRaster = /\.(webp|png|jpg|jpeg)$/i.test(src);
  const baseSrc = isLocal ? `${import.meta.env.BASE_URL}${src.slice(1)}` : src;
  const baseAvifSrc = isLocal && isRaster ? baseSrc.replace(/\.(webp|png|jpg|jpeg)$/i, '.avif') : '';

  return (
    <picture className="block w-full h-full">
      {isLocal && isRaster && <source srcSet={baseAvifSrc} type="image/avif" />}
      <img src={baseSrc} alt={alt} className={className} loading={loading} {...props} />
    </picture>
  );
};

interface SoftwareChapterProps {
  project: Project;
  index: number;
}

const SoftwareChapter: React.FC<SoftwareChapterProps> = ({ project, index }) => {
  const rowRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start end', 'end start'],
  });

  const frameY = useTransform(scrollYProgress, [0, 1], [20, -20]);
  const indexLabel = String(index + 1).padStart(2, '0');
  const isReversed = index % 2 === 1;

  const isWideBanner =
    Boolean(project.wideBanner) || project.imageUrl.toLowerCase().endsWith('.svg');

  return (
    <article
      ref={rowRef}
      className="relative py-14 md:py-20 first:pt-2 border-b border-[rgba(17,17,17,0.08)] last:border-b-0"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Visual Preview Frame */}
        <motion.div
          style={{ y: frameY }}
          className={`lg:col-span-7 ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}
        >
          <CornerFrame className="bg-white border border-[rgba(17,17,17,0.08)] p-3 sm:p-4 shadow-[0_12px_32px_rgba(0,0,0,0.04)]">
            <div
              className={`w-full overflow-hidden rounded-[8px] ${
                isWideBanner ? 'aspect-[25/10] bg-white' : 'aspect-[16/10] bg-[#F4F4F5]'
              }`}
            >
              <OptimizedImage
                src={project.imageUrl}
                alt={project.title}
                loading={index === 0 ? 'eager' : 'lazy'}
                className={`w-full h-full ${isWideBanner ? 'object-contain' : 'object-cover'}`}
              />
            </div>
          </CornerFrame>
        </motion.div>

        {/* Scrollable Editorial Details + Metrics (No action buttons) */}
        <Reveal
          delay={0.05}
          className={`lg:col-span-5 flex flex-col gap-6 ${
            isReversed ? 'lg:order-1' : 'lg:order-2'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-2xl sm:text-3xl font-medium text-[#047857] tabular-nums tracking-[-0.03em]">
                {indexLabel}
              </span>
              <span className="w-6 h-px bg-[rgba(17,17,17,0.16)]" aria-hidden="true" />
              <span className="font-mono text-xs text-[#737373]">
                {project.category || project.liveStatus || 'Software'}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-2xl sm:text-[28px] font-medium text-[#111111] tracking-[-0.02em] leading-[1.18]">
              {project.title}
            </h3>
            <p className="text-[15px] text-[#525252] leading-[1.65]">
              {project.description}
            </p>
          </div>

          {/* Project Metrics Strip */}
          {project.metrics && project.metrics.length > 0 && (
            <div className="grid grid-cols-3 border-y border-[rgba(17,17,17,0.08)] divide-x divide-[rgba(17,17,17,0.08)] py-4">
              {project.metrics.map((metric) => (
                <div key={metric.label} className="px-3 first:pl-0 last:pr-0">
                  <p className="font-mono text-lg sm:text-xl font-medium text-[#111111] tabular-nums tracking-[-0.02em]">
                    {metric.value}
                  </p>
                  <p className="text-[11px] sm:text-[12px] text-[#737373] leading-snug mt-0.5">
                    {metric.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Key Highlights */}
          {project.features && project.features.length > 0 && (
            <ul className="space-y-2">
              {project.features.slice(0, 3).map((feature, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-[13.5px] text-[#525252] leading-snug"
                >
                  <Check className="w-3.5 h-3.5 stroke-[2] text-[#047857] shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Quiet tech tags */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="font-mono text-[11px] px-2.5 py-1 rounded-[6px] bg-white border border-[rgba(17,17,17,0.08)] text-[#525252]"
              >
                {tag}
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </article>
  );
};

type WorkTab = 'software' | 'graphics' | 'video';

type DriftPreset = {
  columns: number;
  tileSize: number;
  gap: number;
  radius: number;
  tilt: number;
  turn: number;
  depth: number;
  speed: number;
  fade: number;
};

const getDriftPreset = (width: number): DriftPreset => {
  if (width < 480) {
    return { columns: 3, tileSize: 124, gap: 10, radius: 11, tilt: 10, turn: -8, depth: 64, speed: 24, fade: 0.28 };
  }
  if (width < 768) {
    return { columns: 4, tileSize: 156, gap: 12, radius: 12, tilt: 12, turn: -10, depth: 76, speed: 28, fade: 0.36 };
  }
  if (width < 1024) {
    return { columns: 5, tileSize: 174, gap: 14, radius: 13, tilt: 13, turn: -11, depth: 86, speed: 30, fade: 0.44 };
  }
  return { columns: 6, tileSize: 192, gap: 16, radius: 14, tilt: 14, turn: -12, depth: 96, speed: 32, fade: 0.5 };
};

interface ProjectsProps {
  onNavigate?: (href: string) => void;
}

const Projects: React.FC<ProjectsProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<WorkTab>('software');
  const [selectedGraphic, setSelectedGraphic] = useState<Project | null>(null);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [isWorkInView, setIsWorkInView] = useState(false);
  const [driftPreset, setDriftPreset] = useState<DriftPreset>(() =>
    getDriftPreset(typeof window !== 'undefined' ? window.innerWidth : 1280)
  );
  const workSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onResize = () => {
      const next = getDriftPreset(window.innerWidth);
      setDriftPreset((prev) => (prev.columns === next.columns ? prev : next));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const el = workSectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsWorkInView(entry.isIntersecting);
      },
      { threshold: 0, rootMargin: '-15% 0px -15% 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleSkipToNext = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate('#experience');
    }
  };

  const codeProjects = useMemo(
    () => projectsData.filter((p) => p.type === 'code'),
    []
  );
  const graphicProjects = useMemo(
    () => projectsData.filter((p) => p.type === 'graphic'),
    []
  );
  const driftWallItems = useMemo<DriftWallItem[]>(
    () =>
      graphicProjects.map((item) => ({
        id: item.id,
        image: resolveUrl(item.thumbnailUrl || item.imageUrl),
        title: item.title,
        category: item.category || 'Brand & Publicity',
      })),
    [graphicProjects]
  );
  const graphicById = useMemo(() => {
    const map = new Map<string | number, Project>();
    graphicProjects.forEach((p) => map.set(p.id, p));
    return map;
  }, [graphicProjects]);
  const videoProjects = useMemo(
    () => projectsData.filter((p) => p.type === 'video'),
    []
  );

  useEffect(() => {
    const isModalOpen = Boolean(selectedGraphic || activeVideo);
    if (!isModalOpen) return;

    const unlockScroll = lockPageScroll();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedGraphic(null);
        setActiveVideo(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      unlockScroll();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedGraphic, activeVideo]);

  const tabs: { id: WorkTab; label: string; count: string }[] = [
    { id: 'software', label: 'Software', count: String(codeProjects.length).padStart(2, '0') },
    { id: 'graphics', label: 'Graphic design', count: '100+' },
    { id: 'video', label: 'Video', count: String(videoProjects.length).padStart(2, '0') },
  ];

  return (
    <>
      <section id="work" ref={workSectionRef} className="relative py-20 md:py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <SectionHeader
              index="01"
              subtitle="Selected work"
              title="Projects & creative archive"
              rightSlot={
                <div
                  role="tablist"
                  aria-label="Project categories"
                  className="inline-flex items-center p-1 rounded-[10px] bg-[#F4F4F5] border border-[rgba(17,17,17,0.08)]"
                >
                  {tabs.map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative px-3.5 py-1.5 rounded-[7px] text-[13px] font-medium transition-colors duration-150 flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] ${
                          active
                            ? 'bg-white text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.05)]'
                            : 'text-[#525252] hover:text-[#111111]'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            active ? 'text-[#047857]' : 'text-[#737373]'
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              }
            />
          </Reveal>

          <AnimatePresence mode="wait">
            {activeTab === 'software' && (
              <motion.div
                key="software"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
              >
                {codeProjects.map((project, idx) => (
                  <SoftwareChapter key={project.id} project={project} index={idx} />
                ))}
              </motion.div>
            )}

            {activeTab === 'graphics' && (
              <motion.div
                key="graphics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <p className="text-[15px] text-[#525252] max-w-2xl">
                    Selected publicity materials, event primers, and organizational branding produced for USTP CDO student organizations and campus campaigns.
                  </p>
                  <p className="font-mono text-[11px] text-[#737373] shrink-0">
                    <span className="sm:hidden">{graphicProjects.length} archived works · Tap any work to inspect</span>
                    <span className="hidden sm:inline">{graphicProjects.length} archived works · Hover to lift · Click to inspect</span>
                  </p>
                </div>

                <CornerFrame className="bg-[#FAFAFA] bg-architectural-grid border border-[rgba(17,17,17,0.08)] shadow-[0_12px_36px_rgba(0,0,0,0.04)]">
                  <div className="relative h-[430px] sm:h-[540px] lg:h-[640px] w-full overflow-hidden">
                    <DriftWall
                      items={driftWallItems}
                      columns={driftPreset.columns}
                      tileWidth={driftPreset.tileSize}
                      tileHeight={driftPreset.tileSize}
                      gap={driftPreset.gap}
                      radius={driftPreset.radius}
                      tilt={driftPreset.tilt}
                      turn={driftPreset.turn}
                      perspective={1200}
                      depth={driftPreset.depth}
                      speed={driftPreset.speed}
                      variance={0.38}
                      parallax={0.5}
                      lift={54}
                      fade={driftPreset.fade}
                      dim={0.88}
                      overlayColor="#FAFAFA"
                      onSelect={(tile) => {
                        if (tile.id !== undefined) {
                          const found = graphicById.get(tile.id);
                          if (found) setSelectedGraphic(found);
                        }
                      }}
                    />
                  </div>
                </CornerFrame>
              </motion.div>
            )}

            {activeTab === 'video' && (
              <motion.div
                key="video"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {videoProjects.map((project, idx) => (
                  <article
                    key={project.id}
                    className="group bg-white border border-[rgba(17,17,17,0.08)] rounded-[16px] p-4 flex flex-col justify-between transition-colors duration-150 hover:border-[rgba(17,17,17,0.18)]"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          if (project.youtubeId) setActiveVideo(project.youtubeId);
                        }}
                        className="relative w-full aspect-video rounded-[10px] overflow-hidden bg-[#F4F4F5] mb-5 block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857]"
                      >
                        <OptimizedImage
                          src={project.imageUrl}
                          alt={project.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors duration-150 flex items-center justify-center">
                          <span className="w-12 h-12 rounded-full bg-white text-[#111111] flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.18)] group-hover:bg-[#047857] group-hover:text-white transition-colors duration-150">
                            <Play className="w-4 h-4 ml-0.5 fill-current" />
                          </span>
                        </div>
                      </button>

                      <span className="font-mono text-xs text-[#737373] tabular-nums block mb-2 px-1">
                        {String(idx + 1).padStart(2, '0')} / Video
                      </span>
                      <h3 className="text-lg font-medium text-[#111111] leading-snug mb-2 px-1">
                        {project.title}
                      </h3>
                      <p className="text-[14px] text-[#525252] leading-relaxed mb-4 px-1">
                        {project.description}
                      </p>
                    </div>

                    <div className="px-1 pt-4 border-t border-[rgba(17,17,17,0.08)] flex items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="font-mono text-[11px] px-2 py-0.5 rounded-[5px] bg-[#F4F4F5] text-[#525252]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (project.youtubeId) setActiveVideo(project.youtubeId);
                        }}
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#047857] hover:text-[#065F46] cursor-pointer"
                      >
                        Watch
                        <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.5]" />
                      </button>
                    </div>
                  </article>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Mobile-only floating Skip button while browsing Graphic Design */}
      <AnimatePresence>
        {activeTab === 'graphics' && isWorkInView && !selectedGraphic && (
          <motion.a
            href="#experience"
            onClick={handleSkipToNext}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
            className="md:hidden fixed bottom-5 right-5 z-50 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#047857] text-white text-[13px] font-medium shadow-[0_10px_28px_rgba(4,120,87,0.3)] active:scale-[0.97] transition-transform"
          >
            <span>Skip gallery</span>
            <ArrowDown className="w-3.5 h-3.5 stroke-[1.75]" />
          </motion.a>
        )}
      </AnimatePresence>

      {/* Graphic Design Lightbox */}
      <AnimatePresence>
        {selectedGraphic && (
          <motion.div
            data-lenis-prevent=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
            className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
            onClick={() => setSelectedGraphic(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.22, ease: EASE_EDITORIAL }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-[min(92vw,760px)] w-full max-h-[88vh] flex flex-col bg-white rounded-[16px] p-3.5 sm:p-4 shadow-[0_24px_64px_rgba(0,0,0,0.2)]"
            >
              <div className="shrink-0 flex items-center justify-between gap-4 pb-2.5 mb-2.5 border-b border-[rgba(17,17,17,0.08)]">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-[#047857]">
                    {selectedGraphic.category || 'Brand & Publicity'}
                  </p>
                  <p className="text-[15px] font-medium text-[#111111] truncate">
                    {selectedGraphic.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedGraphic(null)}
                  aria-label="Close graphic preview"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] text-[#525252] hover:bg-[#F4F4F5] hover:text-[#111111] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4 stroke-[1.5]" />
                </button>
              </div>
              <div
                onContextMenu={(e) => e.preventDefault()}
                className="min-h-0 flex-1 overflow-hidden rounded-[8px] bg-[#F4F4F5] flex items-center justify-center select-none"
              >
                <img
                  src={resolveUrl(selectedGraphic.imageUrl)}
                  alt={selectedGraphic.title}
                  draggable={false}
                  className="pointer-events-none max-h-[70vh] max-w-full w-auto h-auto object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video Lightbox */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            data-lenis-prevent=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
            className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
            onClick={() => setActiveVideo(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl bg-white rounded-[16px] p-3 shadow-[0_24px_64px_rgba(0,0,0,0.28)]"
            >
              <div className="flex justify-end pb-2">
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="Close video player"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] text-[#525252] hover:bg-[#F4F4F5] hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[1.5]" />
                </button>
              </div>
              <div className="relative aspect-video w-full rounded-[8px] overflow-hidden bg-black">
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${activeVideo}?autoplay=1&rel=0&modestbranding=1`}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Projects;
