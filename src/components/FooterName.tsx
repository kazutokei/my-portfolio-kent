import React, { useCallback, useEffect, useRef, useState } from 'react';
import { transform, useAnimationFrame, useInView, useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { kHandle, kShape } from './intro/kAndC';
import { dots } from './intro/letters';
import { easeBack, easeIn, easeInOut, easeOut, lerp, linear, seg } from './intro/timeline';

/** Seconds: the K opens up, the cursor pulls its arm back into place, it fills in, then all rests. */
const OPEN = 1;
const GRAB = 2.6;
const DONE = 3.3;
const FILL = 3.8;
const LOOP = 9;

const GREEN = '#047857';
const fillAt = transform([0, 1], [GREEN, '#ECFDF5']);

/** The big name at the end of the page. Its K keeps getting fixed, as in the intro. */
const FooterName: React.FC = () => {
  const still = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLSpanElement>(null);
  const shapeRef = useRef<SVGSVGElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const time = useRef(0);
  const inView = useInView(ref, { amount: 0.7 });
  const [paused, setPaused] = useState(false);
  const playing = !still && !paused && inView;

  const draw = useCallback((t: number) => {
    const letter = letterRef.current;
    const shape = shapeRef.current;
    const cursor = cursorRef.current;
    if (!letter || !shape || !cursor) return;

    // At rest it is plain text again, like the letters beside it
    const open = seg(t, OPEN, OPEN + 0.4, linear) * (1 - seg(t, FILL, FILL + 0.45, linear));
    letter.style.color = open > 0 ? 'transparent' : '';
    shape.style.visibility = open > 0 ? 'visible' : 'hidden';

    const arm = t < GRAB ? 1 - seg(t, OPEN + 0.1, OPEN + 0.65, easeInOut) : seg(t, GRAB, DONE, easeBack);
    if (open > 0) {
      const { path, points } = kShape(arm);
      const [body, ...squares] = shape.querySelectorAll('path');
      body.setAttribute('d', path);
      body.style.fill = fillAt(open);
      squares.forEach((square) => {
        square.setAttribute('d', dots(points));
        square.style.opacity = String(open);
      });
    }

    const come = seg(t, OPEN + 0.5, GRAB - 0.12, easeOut);
    const leave = seg(t, FILL, FILL + 0.7, easeIn);
    const away = 1 - come + leave;
    const [x, y] = kHandle(arm);
    cursor.style.opacity = String(seg(t, OPEN + 0.5, OPEN + 0.8, linear) * (1 - leave));
    cursor.style.transform = `translate(${x / 1000 + away * 0.5}em, ${lerp(0, 0.35, away) + 0.97 + y / 1000}em)`;
  }, []);

  // Stopped or out of view, the name is whole
  useEffect(() => {
    if (playing) return;
    time.current = 0;
    draw(0);
  }, [playing, draw]);

  useAnimationFrame((_, elapsed) => {
    if (!playing) return;
    time.current = (time.current + Math.min(elapsed, 100) / 1000) % LOOP;
    draw(time.current);
  });

  const Icon = paused ? Play : Pause;

  return (
    <div ref={ref} data-footer-name className="group/name relative mx-auto max-w-6xl overflow-hidden pb-3 pt-4">
      <div
        aria-hidden="true"
        className="pointer-events-none flex translate-y-[8%] select-none items-center justify-center gap-[0.2em] whitespace-nowrap text-[clamp(2rem,8.4vw,7.5rem)] font-medium leading-[0.88] tracking-[-0.04em] text-[#047857]"
      >
        <img
          src={`${import.meta.env.BASE_URL}kc-logo.svg`}
          alt=""
          className="h-[0.92em] w-[0.92em] shrink-0 rounded-[0.2em]"
        />
        <span>
          <span ref={letterRef} className="relative">
            K
            {!still && (
              <>
                <svg
                  ref={shapeRef}
                  viewBox="0 -970 1000 1220"
                  fill="none"
                  className="invisible absolute left-0 top-0 h-[1.22em] w-[1em] overflow-visible"
                >
                  <path vectorEffect="non-scaling-stroke" stroke={GREEN} strokeLinejoin="round" className="stroke-[1px] sm:stroke-[1.5px]" />
                  <path vectorEffect="non-scaling-stroke" stroke={GREEN} strokeLinecap="square" className="stroke-[3.4px] sm:stroke-[9px]" />
                  <path vectorEffect="non-scaling-stroke" stroke="#FFFFFF" strokeLinecap="square" className="stroke-[1.6px] sm:stroke-[6px]" />
                </svg>
                <span ref={cursorRef} className="absolute left-0 top-0 z-10 opacity-0">
                  <span className="-ml-[3.75px] -mt-[2.92px] flex origin-[3.75px_2.92px] items-start max-sm:scale-[0.65]">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0">
                      <path
                        d="M4.5 3.5L19.5 11.2L12.6 13.4L10.2 20.5L4.5 3.5Z"
                        fill={GREEN}
                        stroke="#FFFFFF"
                        strokeWidth="1.75"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="ml-0.5 rounded-[4px] bg-[#047857] px-1.5 py-0.5 font-mono text-[10px] leading-none tracking-normal text-white ring-2 ring-[#FAFAFA] max-sm:hidden">
                      Kent
                    </span>
                  </span>
                </span>
              </>
            )}
          </span>
          ent John Chavo
        </span>
      </div>
      {!still && (
        <button
          type="button"
          onClick={() => setPaused((was) => !was)}
          aria-label={paused ? 'Play name animation' : 'Pause name animation'}
          className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center opacity-0 transition-opacity duration-200 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#047857] group-hover/name:opacity-100 pointer-coarse:opacity-100"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[rgba(17,17,17,0.12)] bg-white text-[#111111]">
            <Icon className="h-3 w-3 stroke-[2]" />
          </span>
        </button>
      )}
    </div>
  );
};

export default FooterName;
