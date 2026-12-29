import React from 'react';
import type { MotionValue } from 'framer-motion';
import { CHEVRON, DOT, STEM } from './kcMark';
import { bigLogo, getStage } from './stage';
import { AT, easeBack, easeOut, lerp, linear, seg, useScene, type Parts } from './timeline';

const TILE_LAYERS = 12;
const MARK_LAYERS = 6;
const STEP = 0.36; // vmin between layers

const draw = (parts: Parts, t: number) => {
  const on = t >= AT.logo - 0.03;
  parts.root.style.visibility = on ? 'visible' : 'hidden';
  if (!on) return;

  const stage = getStage();
  const from = bigLogo(stage);
  const to = stage.logo;
  const fly = seg(t, AT.fly, AT.landed);
  const pop = seg(t, AT.logo - 0.03, AT.logo + 0.24, easeBack);
  const turn = seg(t, AT.logo + 0.04, AT.click - 0.02);
  const scale = lerp(1, to.size / from.size, fly) * lerp(0.72, 1, pop);
  const x = (to.x - from.x) * fly;
  const y = (to.y - from.y) * fly;

  parts.view.style.opacity = String(seg(t, AT.logo - 0.03, AT.logo + 0.03, linear));
  parts.view.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
  parts.body.style.transform = `rotateX(${14 * Math.sin(Math.PI * turn)}deg) rotateY(${360 * turn}deg)`;
  parts.sheen.setAttribute('x', String(lerp(-50, 80, seg(t, AT.click - 0.3, AT.click + 0.1))));

  // A soft green pulse as it becomes solid
  const pulse = seg(t, AT.logo, AT.logo + 0.6, easeOut);
  parts.ring.style.opacity = String(t < AT.logo ? 0 : (1 - pulse) * 0.7);
  parts.ring.style.transform = `scale(${lerp(0.9, 2.1, pulse)})`;
  parts.bloom.style.opacity = String(lerp(0.9, 0.4, pulse) * pop * (1 - seg(t, AT.fly, AT.fly + 0.2, linear)));

  // The light it leaves behind
  const flown = Math.hypot(x, y);
  parts.trail.style.width = `${flown}px`;
  parts.trail.style.height = `${from.size * scale * 0.72}px`;
  parts.trail.style.transform = `rotate(${Math.atan2(to.y - from.y, to.x - from.x)}rad) translateY(-50%)`;
  parts.trail.style.opacity = String(seg(t, AT.fly, AT.fly + 0.1, linear) * (1 - seg(t, AT.landed - 0.12, AT.landed + 0.14, linear)));
};

const Layer: React.FC<{ z: number; children: React.ReactNode }> = ({ z, children }) => (
  <svg
    viewBox="0 0 64 64"
    className="absolute inset-0 h-full w-full overflow-visible"
    style={{ transform: `translateZ(${z}vmin)` }}
  >
    {children}
  </svg>
);

/** The logo turns once, then the Launch click sends it to its place in the menu. */
const LogoScene: React.FC<{ clock: MotionValue<number> }> = ({ clock }) => {
  const ref = useScene(clock, draw);

  return (
    <div ref={ref} className="absolute inset-0">
      <div className="absolute left-1/2 top-[45%] -ml-[45vmin] -mt-[45vmin] h-[90vmin] w-[90vmin]">
        <div
          data-part="bloom"
          className="absolute inset-0"
          style={{ background: 'radial-gradient(closest-side, rgba(52,211,153,0.5), rgba(16,185,129,0.18) 50%, transparent)' }}
        />
        <div data-part="ring" className="absolute inset-[30vmin] rounded-[24%] border-2 border-[#A7F3D0]" />
      </div>
      <div
        data-part="trail"
        className="absolute left-1/2 top-[45%] origin-top-left"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(16,185,129,0.35) 60%, rgba(110,231,183,0.9))' }}
      />
      <div
        data-part="view"
        className="absolute left-1/2 top-[45%] -ml-[15vmin] -mt-[15vmin] h-[30vmin] w-[30vmin]"
        style={{ perspective: '100vmin' }}
      >
        <div data-part="body" className="relative h-full w-full" style={{ transformStyle: 'preserve-3d' }}>
          {Array.from({ length: TILE_LAYERS }, (_, i) => {
            const top = i === TILE_LAYERS - 1;
            return (
              <Layer key={`tile-${i}`} z={(i - TILE_LAYERS + 1) * STEP}>
                <rect width="64" height="64" rx="15" fill={top ? '#047857' : '#03543F'} />
                {top && (
                  <>
                    <clipPath id="intro-tile">
                      <rect width="64" height="64" rx="15" />
                    </clipPath>
                    <linearGradient id="intro-sheen">
                      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
                      <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.35" />
                      <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                    <g clipPath="url(#intro-tile)">
                      <rect data-part="sheen" y="-20" width="26" height="110" fill="url(#intro-sheen)" transform="skewX(-18)" />
                    </g>
                  </>
                )}
              </Layer>
            );
          })}
          {Array.from({ length: MARK_LAYERS }, (_, i) => {
            const top = i === MARK_LAYERS - 1;
            const fill = top ? '#FFFFFF' : '#A7C9BC';
            return (
              <Layer key={`mark-${i}`} z={(i + 1) * STEP}>
                <path d={STEM} fill={fill} />
                <path d={CHEVRON} fill={fill} />
                <circle {...DOT} fill={top ? '#A7F3D0' : '#6FBF9C'} />
              </Layer>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LogoScene;
