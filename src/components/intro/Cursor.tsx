import React from 'react';
import type { MotionValue } from 'framer-motion';
import { cCorner, kCorner } from './camera';
import { getStage, toolbarStep } from './stage';
import { AT, END, easeOut, lerp, linear, seg, useScene, type Parts } from './timeline';

/** The arrow's tip inside its 20px drawing. */
const TIP = { x: 3.75, y: 2.92 };

const draw = (parts: Parts, t: number) => {
  const stage = getStage();
  const { w, h } = stage;
  const build = toolbarStep(stage, 1);
  const launch = toolbarStep(stage, 2);
  const big = w < 640 ? 1.4 : 2;

  // Each stop is where the tip goes next, and by when
  const stops = [
    { from: 0.08, to: AT.kGrab - 0.03, ...kCorner(t, stage), size: big },
    { from: AT.kDone + 0.08, to: AT.cGrab - 0.04, ...cCorner(t, stage), size: big },
    { from: AT.pullBack + 0.04, to: AT.build - 0.07, x: build.x + 16, y: build.y + 8, size: Math.min(big, 1.5) },
    { from: AT.logo + 0.1, to: AT.click - 0.1, x: launch.x + 20, y: launch.y + 8, size: Math.min(big, 1.5) },
    { from: AT.fly + 0.14, to: END - 0.06, x: stage.cursor.x + TIP.x, y: stage.cursor.y + TIP.y, size: 1 },
  ];
  let x = w * 0.86;
  let y = h * 1.05;
  let size = big;
  stops.forEach((stop) => {
    const k = seg(t, stop.from, stop.to);
    x = lerp(x, stop.x, k);
    y = lerp(y, stop.y, k);
    size = lerp(size, stop.size, k);
  });

  const press = [AT.build, AT.click].reduce(
    (sum, at) => sum + seg(t, at - 0.06, at, linear) - seg(t, at, at + 0.1, easeOut),
    0
  );
  size *= 1 - press * 0.14;
  parts.cursor.style.transform = `translate(${x - TIP.x * size}px, ${y - TIP.y * size}px) scale(${size})`;
};

/** The same "Kent" cursor as on the portrait, which takes over from this one. */
const Cursor: React.FC<{ clock: MotionValue<number> }> = ({ clock }) => {
  const ref = useScene(clock, draw);
  return (
    <div ref={ref} className="absolute inset-0">
      <div data-part="cursor" className="absolute left-0 top-0 flex origin-top-left items-start">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0">
          <path d="M4.5 3.5L19.5 11.2L12.6 13.4L10.2 20.5L4.5 3.5Z" fill="#047857" stroke="#FFFFFF" strokeWidth="1.75" strokeLinejoin="round" />
        </svg>
        <span className="mt-3 -ml-1 rounded-[4px] bg-[#047857] px-1.5 py-0.5 font-mono text-[10px] leading-none text-white">Kent</span>
      </div>
    </div>
  );
};

export default Cursor;
