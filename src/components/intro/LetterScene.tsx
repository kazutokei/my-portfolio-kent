import React from 'react';
import { transform, type MotionValue } from 'framer-motion';
import { NAME_LETTERS, cFixed, camera, kFixed } from './camera';
import { cShape, kShape } from './kAndC';
import { LETTERS, dots } from './letters';
import { bigLogo, getStage } from './stage';
import { AT, lerp, linear, seg, useScene, type Parts } from './timeline';

const LETTER_FILL = '#07382C';
const inkIn = transform([AT.nameIn + 0.23, AT.nameIn + 0.58], [LETTER_FILL, '#111111']);

const setShape = (parts: Parts, i: number, shape: ReturnType<typeof kShape>) => {
  const d = dots(shape.points);
  parts[`line${i}`].setAttribute('d', shape.path);
  parts[`fill${i}`].setAttribute('d', shape.path);
  parts[`edge${i}`].setAttribute('d', d);
  parts[`dot${i}`].setAttribute('d', d);
};

const draw = (parts: Parts, t: number) => {
  const landing = t >= AT.nameIn;
  const on = t < AT.meet + 0.2 || landing;
  parts.root.style.visibility = on ? 'visible' : 'hidden';
  if (!on) return;

  const stage = getStage();
  const cam = camera(t, stage);
  const logo = bigLogo(stage);
  const lift = seg(t, AT.build, AT.meet);
  const land = seg(t, AT.nameIn, AT.nameLanded);
  const near = 1 - seg(t, AT.pullBack, AT.wholeName);

  const line = lerp(1.25, 2, near) * (1 - seg(t, AT.nameIn + 0.33, AT.nameIn + 0.58, linear));
  const css = (parts.root as HTMLElement).style;
  css.setProperty('--line', `${line * 2}px`);
  css.setProperty('--edge', `${lerp(stage.w < 640 ? 3.6 : 6, 14, near)}px`);
  css.setProperty('--dot', `${lerp(stage.w < 640 ? 1.8 : 3, 9, near)}px`);
  css.setProperty('--ink', landing ? inkIn(t) : LETTER_FILL);
  css.setProperty('--dots', landing ? '0' : String(1 - seg(t, AT.build, AT.build + 0.15, linear)));

  NAME_LETTERS.forEach(({ char, x }, i) => {
    const intoLogo = char === 'K' || char === 'C';
    let scale = cam.scale;
    let left = stage.w / 2 + (x - cam.x) * scale;
    let base = stage.h / 2 - cam.y * scale;
    let opacity = seg(t, 0, 0.15, linear);

    if (landing) {
      const spot = stage.name[i];
      opacity = spot ? seg(t, AT.nameIn, AT.nameIn + 0.14, linear) : 0;
      if (spot) {
        left = lerp(left, spot.x, land);
        base = lerp(base, spot.baseline, land);
        scale = lerp(scale, spot.size / 1000, land);
      }
    } else if (intoLogo) {
      const size = (logo.size * 0.53) / 720;
      const side = char === 'K' ? -0.14 : 0.14;
      const middle = char === 'K' ? 367 : 391;
      left = lerp(left, logo.x + side * logo.size - middle * size, lift);
      base = lerp(base, logo.y + 360 * size, lift);
      scale = lerp(scale, size, lift);
      opacity = 1 - seg(t, AT.meet, AT.meet + 0.18, linear);
    } else {
      opacity *= 1 - seg(t, AT.build, AT.build + 0.22, linear);
    }

    const el = parts[`letter${i}`];
    // Close up, most of the name is off screen and need not be drawn
    const seen = opacity > 0 && left < stage.w && left + 760 * scale > 0;
    (el as SVGElement).style.display = seen ? '' : 'none';
    if (!seen) return;
    el.setAttribute('opacity', opacity.toFixed(3));
    el.setAttribute('transform', `matrix(${scale.toFixed(5)} 0 0 ${scale.toFixed(5)} ${left.toFixed(2)} ${base.toFixed(2)})`);
    if (char === 'K') setShape(parts, i, kShape(landing ? 1 : kFixed(t)));
    if (char === 'C') setShape(parts, i, cShape(landing ? 1 : cFixed(t)));
  });
};

/** The name in outline: K and C get fixed, leave to become the logo, then the whole name lands on the page. */
const LetterScene: React.FC<{ clock: MotionValue<number> }> = ({ clock }) => {
  const ref = useScene(clock, draw);

  return (
    <div ref={ref} className="absolute inset-0">
      <svg className="h-full w-full overflow-visible" fill="none">
        {NAME_LETTERS.map(({ char }, i) => {
          const letter = LETTERS[char];
          const points = letter && dots(letter.points);
          return (
            <g key={i} data-part={`letter${i}`}>
              {/* The fill sits on the line, hiding its inner half and any overlaps inside a letter */}
              <path data-part={`line${i}`} d={letter?.path} vectorEffect="non-scaling-stroke" stroke="#D1FAE5" strokeLinejoin="round" style={{ strokeWidth: 'var(--line)' }} />
              <path data-part={`fill${i}`} d={letter?.path} style={{ fill: 'var(--ink)' }} />
              <g strokeLinecap="square" style={{ opacity: 'var(--dots)' }}>
                <path data-part={`edge${i}`} d={points} vectorEffect="non-scaling-stroke" stroke="#10B981" style={{ strokeWidth: 'var(--edge)' }} />
                <path data-part={`dot${i}`} d={points} vectorEffect="non-scaling-stroke" stroke="#FFFFFF" style={{ strokeWidth: 'var(--dot)' }} />
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default LetterScene;
