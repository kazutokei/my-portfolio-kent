import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { whenQuiet } from '../demos/whenQuiet';
import type { SceneId } from './sceneId';

const SCENES: Record<SceneId, React.LazyExoticComponent<React.FC>> = {
  sift: lazy(() => import('./SiftScene')),
  irequest: lazy(() => import('./IRequestScene')),
  locatr: lazy(() => import('./LocatRScene')),
  namedraw: lazy(() => import('./NameDrawScene')),
  alisto: lazy(() => import('./AlistoScene')),
};

/**
 * Sets a scene up in a quiet moment after the intro, so that work never lands mid-scroll,
 * or when it is about to scroll into view if that comes first. The frame never changes size.
 */
const ProjectScene: React.FC<{ id: SceneId }> = ({ id }) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const Scene = SCENES[id];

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
    <div ref={frameRef} className="aspect-[16/10] w-full rounded-[8px] bg-[#F4F4F5] [content-visibility:auto]">
      {ready && (
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      )}
    </div>
  );
};

export default ProjectScene;
