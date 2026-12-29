import React from 'react';
import type { MotionValue } from 'framer-motion';
import { bigLogo, getStage } from './stage';
import { AT, lerp, seg, useScene, type Parts } from './timeline';

/** Shows `style`'s element only ahead of an edge that follows the logo across the screen. */
const sweep = (style: CSSStyleDeclaration, k: number) => {
  style.visibility = k < 1 ? 'visible' : 'hidden';
  if (k <= 0 || k >= 1) {
    style.clipPath = 'none';
    return;
  }

  const stage = getStage();
  const { x, y } = bigLogo(stage);
  const length = Math.hypot(stage.logo.x - x, stage.logo.y - y) || 1;
  const ux = (stage.logo.x - x) / length;
  const uy = (stage.logo.y - y) / length;
  const reach = stage.w + stage.h;
  const across = [[0, 0], [stage.w, 0], [stage.w, stage.h], [0, stage.h]].map(
    ([cx, cy]) => (cx - x) * ux + (cy - y) * uy
  );
  const edge = lerp(Math.min(...across), Math.max(...across), k);
  const point = (along: number, side: number) =>
    `${(x + ux * along - uy * side).toFixed(1)}px ${(y + uy * along + ux * side).toFixed(1)}px`;
  style.clipPath = `polygon(${point(edge, -reach)}, ${point(edge, reach)}, ${point(edge + reach * 2, reach)}, ${point(edge + reach * 2, -reach)})`;
};

const draw = (parts: Parts, t: number) => {
  // The dark goes first, then two bands of colour, then the page shows
  ['dark', 'emerald', 'mint'].forEach((name, i) => {
    sweep(parts[name].style, seg(t, AT.fly + i * 0.06, AT.landed + 0.02 + i * 0.06));
  });
};

/** The dark green everything is drawn on, until the logo flies off with it. */
const Backdrop: React.FC<{ clock: MotionValue<number> }> = ({ clock }) => {
  const ref = useScene(clock, draw);
  return (
    <div ref={ref} className="absolute inset-0">
      <div data-part="mint" className="absolute inset-0 bg-[#A7F3D0]" />
      <div data-part="emerald" className="absolute inset-0 bg-[#10B981]" />
      <div
        data-part="dark"
        className="absolute inset-0"
        style={{ background: 'radial-gradient(110% 110% at 50% 35%, #053B2D, #022C22 60%, #011F18)' }}
      />
    </div>
  );
};

export default Backdrop;
