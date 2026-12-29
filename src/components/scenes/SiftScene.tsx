import React from 'react';
import { easeInOut, easeOut, lerp, linear, seg } from '../intro/timeline';
import type { Parts } from '../intro/timeline';
import Laptop from './Laptop';
import SceneStage from './SceneStage';
import { CUTS, drawDevices, kickAt, lookAt, u } from './devices';
import { LETTERS } from './siftBrand';

/** The logo's bars on its 64-unit tile: they start as full-width rows and sift down to size. */
const BARS = [
  { y: 18, width: 38 },
  { y: 29, width: 25 },
  { y: 40, width: 12 },
];
const ROW = 250;

const draw = (parts: Parts, t: number) => {
  const look = lookAt(t);
  const root = parts.root as HTMLElement;
  root.style.backgroundColor = ['#e5a93c', '#f4f4f4', '#101011'][look];
  root.style.setProperty('--bar', look === 2 ? '#ededed' : '#19191b');
  root.style.setProperty('--last', look === 0 ? '#ffffff' : '#e5a93c');
  parts.backdrop.style.opacity = String(seg(t, CUTS[2], 2.2, linear));
  parts.tile.style.opacity = look === 2 ? '1' : '0';

  BARS.forEach((bar, i) => {
    const enter = seg(t, 0.05 + i * 0.1, 0.45 + i * 0.1, easeOut);
    const width = lerp(ROW, bar.width, seg(t, 0.5 + i * 0.08, 0.88 + i * 0.08, easeInOut));
    const el = parts[`bar${i}`];
    el.setAttribute('width', String(width));
    el.setAttribute('x', String(32 - width / 2 + (1 - enter) * (i % 2 ? 260 : -260)));
  });

  const settle = seg(t, 1.4, 1.95, easeInOut);
  parts.mark.style.transform = `translate(${u(lerp(330, 0, settle))}, ${u(lerp(17, 0, settle))}) scale(${lerp(1.7, 1, settle) + kickAt(t)})`;
  LETTERS.forEach((_, i) => {
    const k = seg(t, 1.8 + i * 0.08, 2.2 + i * 0.08, easeOut);
    parts[`letter${i}`].setAttribute('transform', `translate(0 ${(1 - k) * 820})`);
  });
  parts.sub.style.transform = `translateY(${(1 - seg(t, 2.1, 2.5, easeOut)) * 115}%)`;
  drawDevices(parts, t);
};

/** Sift: full-width rows are sifted down into the logo. */
const SiftScene: React.FC = () => (
  <SceneStage app="Sift" label="Local File Triage, with the app open on a laptop" draw={draw} dark>
    <div
      data-part="backdrop"
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(60% 70% at 78% 40%, rgba(229,169,60,.16), transparent), radial-gradient(50% 60% at 12% 85%, rgba(16,120,90,.16), transparent)',
      }}
    />
    <svg
      data-part="mark"
      viewBox="0 0 64 64"
      className="absolute overflow-visible"
      style={{ left: u(75), top: u(200), width: u(190), height: u(190), transformOrigin: '50% 50%' }}
    >
      <rect data-part="tile" x=".5" y=".5" width="63" height="63" rx="15" fill="#1b1b1e" stroke="#8a6a2c" strokeWidth=".7" />
      {BARS.map((bar, i) => (
        <rect key={bar.y} data-part={`bar${i}`} y={bar.y} height="7" rx="3.5" fill={i === 2 ? 'var(--last)' : 'var(--bar)'} />
      ))}
    </svg>
    <svg viewBox="30 0 1590 775" className="absolute overflow-hidden" style={{ left: u(655), top: u(206), width: u(290), height: u(141.4) }}>
      {LETTERS.map((d, i) => (
        <path key={d} data-part={`letter${i}`} d={d} fill="#f2f2f2" />
      ))}
    </svg>
    <div className="absolute overflow-hidden" style={{ left: u(657), top: u(356), width: u(300) }}>
      <p data-part="sub" className="font-medium leading-[1.3] text-[#b8b8b8]" style={{ fontSize: u(31) }}>
        Local File Triage
      </p>
    </div>
    <Laptop screen="sift_screen.webp" left={290} top={420} rim="#45474d" />
  </SceneStage>
);

export default SiftScene;
