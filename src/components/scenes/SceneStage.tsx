import React, { useCallback, useEffect, useRef, useState } from 'react';
import { animate, motionValue, useReducedMotion } from 'framer-motion';
import type { AnimationPlaybackControls } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useScene } from '../intro/timeline';
import type { Parts } from '../intro/timeline';
import { END } from './devices';

interface SceneStageProps {
  app: string;
  label: string;
  draw: (parts: Parts, t: number) => void;
  dark?: boolean;
  children: React.ReactNode;
}

/** Plays a project's branding scene once when it is scrolled to, then holds the last picture. */
const SceneStage: React.FC<SceneStageProps> = ({ app, label, draw, dark = false, children }) => {
  const still = Boolean(useReducedMotion());
  const [clock] = useState(() => motionValue(still ? END : 0));
  const [ended, setEnded] = useState(still);
  const playback = useRef<AnimationPlaybackControls | null>(null);
  const ref = useScene(clock, draw);

  const play = useCallback(() => {
    playback.current?.stop();
    setEnded(false);
    clock.set(0);
    playback.current = animate(clock, END, { duration: END, ease: 'linear', onComplete: () => setEnded(true) });
  }, [clock]);

  useEffect(() => {
    const root = ref.current;
    if (!root || still) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[entries.length - 1].isIntersecting) return;
        observer.disconnect();
        play();
      },
      { threshold: 0.6 }
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      playback.current?.stop();
    };
  }, [ref, play, still]);

  return (
    <div className="@container relative h-full w-full">
      <div
        ref={ref}
        role="img"
        aria-label={`${app}: ${label}`}
        className="absolute inset-0 overflow-hidden rounded-[8px] select-none"
      >
        {children}
      </div>
      {!still && (
        <button
          type="button"
          onClick={play}
          aria-label={`Replay the ${app} animation`}
          className={`absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center transition-opacity duration-300 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-current ${
            dark ? 'text-white/75 hover:text-white' : 'text-[#1a1851]/70 hover:text-[#1a1851]'
          } ${ended ? '' : 'pointer-events-none opacity-0'}`}
        >
          <RotateCcw className="h-4 w-4 stroke-[1.75]" />
        </button>
      )}
    </div>
  );
};

export default SceneStage;
