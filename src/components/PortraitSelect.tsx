import React, { useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';

const HANDLES = ['-left-1 -top-1', '-right-1 -top-1', '-left-1 -bottom-1', '-right-1 -bottom-1'];

/** A small loop over the portrait: a design tool's cursor comes in and selects the photo. */
const PortraitSelect: React.FC = () => {
  const still = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const [paused, setPaused] = useState(false);
  if (still) return null;
  const Icon = paused ? Play : Pause;
  const style = { animationPlayState: paused || !inView ? 'paused' : 'running' };

  return (
    <div ref={ref} className="group/select absolute inset-0">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div data-loop="frame" style={style} className="absolute inset-0 border-[1.5px] border-[#047857] opacity-0 animate-select-frame">
          {HANDLES.map((place) => (
            <span key={place} className={`absolute h-2 w-2 border-[1.5px] border-[#047857] bg-white ${place}`} />
          ))}
        </div>
        <div data-loop="cursor" style={style} className="absolute left-[70%] top-[72%] flex items-start opacity-0 animate-select-cursor">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0">
            <path
              d="M4.5 3.5L19.5 11.2L12.6 13.4L10.2 20.5L4.5 3.5Z"
              fill="#047857"
              stroke="#FFFFFF"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
          </svg>
          <span className="mt-3 -ml-1 rounded-[4px] bg-[#047857] px-1.5 py-0.5 font-mono text-[10px] leading-none text-white">
            Kent
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((was) => !was)}
        aria-label={paused ? 'Play photo animation' : 'Pause photo animation'}
        className="absolute bottom-0 right-0 flex h-11 w-11 cursor-pointer items-center justify-center opacity-0 transition-opacity duration-200 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white group-hover/select:opacity-100 pointer-coarse:opacity-100"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-white">
          <Icon className="h-3 w-3 stroke-[2]" />
        </span>
      </button>
    </div>
  );
};

export default PortraitSelect;
