import React from 'react';
import type { MotionValue } from 'framer-motion';
import { STEP_W, getStage, toolbarStep } from './stage';
import { AT, easeIn, easeOut, lerp, linear, seg, useScene, type Parts } from './timeline';

const STEPS = ['Design', 'Build', 'Launch'];
const PAD = 5;

const pressAt = (t: number, at: number) =>
  seg(t, at - 0.06, at, linear) - seg(t, at, at + 0.1, linear);

const draw = (parts: Parts, t: number) => {
  const on = t < AT.fly + 0.3;
  parts.root.style.visibility = on ? 'visible' : 'hidden';
  if (!on) return;

  const middle = toolbarStep(getStage(), 1);
  const leave = seg(t, AT.fly, AT.fly + 0.28, easeIn);
  const come = seg(t, 0, 0.3, easeOut);
  const press = pressAt(t, AT.build) + pressAt(t, AT.click);
  parts.bar.style.transform =
    `translate(${middle.x}px, ${middle.y + lerp(30, 0, come) + leave * 160}px) translate(-50%, -50%) scale(${1 - press * 0.03})`;
  parts.bar.style.opacity = String(come);

  const step = seg(t, AT.build - 0.06, AT.build + 0.12) + seg(t, AT.click - 0.1, AT.click + 0.04);
  parts.pick.style.transform = `translateX(${step * STEP_W}px)`;
  STEPS.forEach((_, i) => {
    parts[`step${i}`].style.color = Math.abs(step - i) < 0.5 ? '#022C22' : '#D1FAE5';
  });
};

/** The steps the intro goes through. The cursor picks the next one. */
const Toolbar: React.FC<{ clock: MotionValue<number> }> = ({ clock }) => {
  const ref = useScene(clock, draw);
  return (
    <div ref={ref} className="absolute inset-0">
      <div
        data-part="bar"
        className="absolute left-0 top-0 flex rounded-[12px] border border-white/20 bg-[#03231B] text-[14px] font-medium shadow-[0_12px_32px_rgba(0,0,0,0.35)]"
        style={{ padding: PAD }}
      >
        <div data-part="pick" className="absolute h-9 rounded-[8px] bg-[#A7F3D0]" style={{ width: STEP_W }} />
        {STEPS.map((label, i) => (
          <span key={label} data-part={`step${i}`} className="relative grid h-9 place-items-center" style={{ width: STEP_W }}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
};

export default Toolbar;
