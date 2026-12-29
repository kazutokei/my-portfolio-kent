import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { DemoId } from './demoId';
import { whenQuiet } from './whenQuiet';

const DEMOS: Record<DemoId, React.LazyExoticComponent<React.FC>> = {
  sift: lazy(() => import('./SiftDemo')),
  irequest: lazy(() => import('./IRequestDemo')),
  locatr: lazy(() => import('./LocatRDemo')),
  namedraw: lazy(() => import('./NameDrawDemo')),
  alisto: lazy(() => import('./AlistoDemo')),
};

/**
 * Sets a demo up in a quiet moment after the intro, so that work never lands mid-scroll,
 * or when it is about to scroll into view if that comes first. The frame never changes size.
 */
const ProjectDemo: React.FC<{ id: DemoId }> = ({ id }) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const Demo = DEMOS[id];

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || ready) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setReady(true), {
      rootMargin: '900px 0px',
    });
    observer.observe(frame);
    const cancel = whenQuiet(() => setReady(true));
    return () => {
      observer.disconnect();
      cancel();
    };
  }, [ready]);

  return (
    <>
      {/* The browser skips drawing the demo while it is off screen */}
      <div
        ref={frameRef}
        className="aspect-[4/5] w-full rounded-[8px] bg-[#F4F4F5] [content-visibility:auto] sm:aspect-[16/10]"
      >
        {ready && (
          <Suspense fallback={null}>
            <Demo />
          </Suspense>
        )}
      </div>
      <p className="px-1 pt-3 text-[12px] leading-snug text-[#666666]">
        Simplified demo with sample data. The actual product looks and works differently.
      </p>
    </>
  );
};

export default ProjectDemo;
