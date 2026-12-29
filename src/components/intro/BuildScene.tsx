import React from 'react';
import type { MotionValue } from 'framer-motion';
import { CHEVRON, DOT, STEM } from './kcMark';
import { bigLogo, getStage } from './stage';
import { AT, easeOut, lerp, linear, seg, useScene, type Parts } from './timeline';

/** Edges of the logo's own grid, which the guides mark out. */
const ACROSS = [15, 32, 49];
const DOWN = [15, 24, 39.5, 50.5];
const CORNERS = 'M15 20h.01M20 15h.01M24 15h.01M24 49h.01M15 49h.01M25.5 32h.01M39.5 15h.01M50.5 15h.01M37 32h.01M50.5 49h.01M39.5 49h.01';

const draw = (parts: Parts, t: number) => {
  const on = t >= AT.build && t < AT.logo + 0.12;
  parts.root.style.visibility = on ? 'visible' : 'hidden';
  if (!on) return;

  const stage = getStage();
  const { x, y, size } = bigLogo(stage);
  const unit = size / 64;
  const gone = seg(t, AT.logo - 0.02, AT.logo + 0.1, linear);
  parts.sheet.setAttribute('transform', `translate(${x - size / 2} ${y - size / 2}) scale(${unit})`);
  parts.sheet.setAttribute('opacity', String(1 - gone));

  const far = (stage.w + stage.h) / unit;
  ACROSS.forEach((at, i) => {
    const k = seg(t, AT.build + 0.06 + i * 0.05, AT.meet + i * 0.05, easeOut);
    const line = parts[`across${i}`];
    line.setAttribute('x1', String(-far));
    line.setAttribute('x2', String(lerp(-far, far, k)));
    line.setAttribute('y1', String(at));
    line.setAttribute('y2', String(at));
  });
  DOWN.forEach((at, i) => {
    const k = seg(t, AT.build + 0.1 + i * 0.05, AT.meet + i * 0.05, easeOut);
    const line = parts[`down${i}`];
    line.setAttribute('x1', String(at));
    line.setAttribute('x2', String(at));
    line.setAttribute('y1', String(-far));
    line.setAttribute('y2', String(lerp(-far, far, k)));
  });

  const drawn = seg(t, AT.meet - 0.04, AT.logo - 0.06);
  parts.marks.style.strokeDashoffset = String(1 - drawn);
  parts.marks.style.opacity = drawn > 0 ? '1' : '0';
  parts.marks.style.fill = `rgba(255,255,255,${seg(t, AT.logo - 0.14, AT.logo, linear)})`;
  parts.corners.setAttribute('opacity', String(seg(t, AT.meet + 0.1, AT.meet + 0.25, linear)));
};

/** Guides mark out the logo's grid, and the logo is drawn along them where K and C met. */
const BuildScene: React.FC<{ clock: MotionValue<number> }> = ({ clock }) => {
  const ref = useScene(clock, draw);
  const thin = { vectorEffect: 'non-scaling-stroke' } as const;

  return (
    <div ref={ref} className="absolute inset-0">
      <svg className="h-full w-full overflow-visible" fill="none">
        <g data-part="sheet">
          <g stroke="#A7F3D0" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="6 6">
            {ACROSS.map((at, i) => (
              <line key={at} data-part={`across${i}`} {...thin} />
            ))}
            {DOWN.map((at, i) => (
              <line key={at} data-part={`down${i}`} {...thin} />
            ))}
          </g>
          {/* Dashes on these scale with the drawing, so the lines grow evenly at any size */}
          <g data-part="marks" stroke="#FFFFFF" strokeWidth="0.55" strokeLinejoin="round" style={{ strokeDasharray: 1 }}>
            <rect width="64" height="64" rx="15" pathLength={1} fill="none" />
            <path d={STEM} pathLength={1} />
            <path d={CHEVRON} pathLength={1} />
            <circle {...DOT} pathLength={1} />
          </g>
          <g data-part="corners" strokeLinecap="square">
            <path d={CORNERS} stroke="#10B981" strokeWidth="7" {...thin} />
            <path d={CORNERS} stroke="#FFFFFF" strokeWidth="4" {...thin} />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default BuildScene;
