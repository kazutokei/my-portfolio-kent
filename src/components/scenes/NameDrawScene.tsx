import React from 'react';
import { easeBack, easeInOut, easeOut, lerp, linear, seg } from '../intro/timeline';
import type { Parts } from '../intro/timeline';
import Laptop from './Laptop';
import Phone from './Phone';
import SceneStage from './SceneStage';
import { CUTS, drawDevices, kickAt, lookAt, u } from './devices';
import { LETTERS } from './nameDrawBrand';

const SNOW = [
  [40, 70, 6], [92, 250, 8], [58, 410, 6], [150, 330, 4], [118, 560, 9], [210, 500, 5], [330, 32, 5], [480, 26, 7],
  [610, 40, 4], [735, 30, 6], [905, 60, 8], [960, 230, 6], [890, 330, 9], [945, 455, 7], [860, 540, 5], [600, 590, 6],
  [380, 596, 7], [150, 215, 4], [840, 235, 5],
];
const FLAKES = [
  [70, 160, 30], [60, 500, 38], [190, 410, 20], [925, 150, 40], [900, 420, 28], [965, 340, 18], [850, 590, 24], [270, 580, 22],
];
const ARMS = [0, 60, 120].map((a) => `rotate(${a})`);

const draw = (parts: Parts, t: number) => {
  const look = lookAt(t);
  const root = parts.root as HTMLElement;
  root.style.backgroundColor = ['#c62828', '#f3c766', '#16306b'][look];
  root.style.setProperty('--ribbon', look === 0 ? '#f8d98a' : '#c62828');
  parts.backdrop.style.opacity = String(seg(t, CUTS[2], 2.2, linear));
  parts.coin.style.opacity = look === 2 ? '1' : '0';

  // The gift packs itself: box, lid, bow
  parts.box.setAttribute('transform', `translate(0 ${(1 - seg(t, 0.05, 0.4, easeOut)) * 60})`);
  const shut = seg(t, 0.3, 0.62, easeOut);
  const lift = seg(t, 1.72, 1.92, easeOut) * (1 - seg(t, 2.42, 2.62, easeInOut));
  parts.lid.setAttribute('transform', `translate(${lift * 3} ${(1 - shut) * -60 - lift * 8}) rotate(${lift * 16} 37 23)`);
  parts.bow.setAttribute('transform', `translate(24 16.5) scale(${seg(t, 0.6, 0.92, easeBack)}) translate(-24 -16.5)`);

  const settle = seg(t, 1.35, 1.8, easeInOut);
  parts.mark.style.transform = `translate(${u(lerp(291, 0, settle))}, ${u(lerp(190, 0, settle))}) scale(${lerp(2.7, 1, settle) + kickAt(t)})`;

  // The letters are drawn out of the open box, one by one
  LETTERS.forEach(({ x }, i) => {
    const k = seg(t, 1.8 + i * 0.065, 2.25 + i * 0.065, easeOut);
    const px = lerp(-850, x, k);
    const py = 420 - Math.sin(Math.PI * k) * 620;
    parts[`letter${i}`].setAttribute('transform', `translate(${px} ${py}) rotate(${(1 - k) * -60}) scale(${k}) translate(${-x} -420)`);
  });
  drawDevices(parts, t);
};

/** Name Draw: a gift packs itself, then the name is drawn out of it. */
const NameDrawScene: React.FC = () => (
  <SceneStage app="Name Draw" label="the holiday lobby, open on a laptop and a phone" draw={draw} dark>
    <div data-part="backdrop" className="absolute inset-0" style={{ background: 'linear-gradient(160deg, #15406f, #1c2f6e 45%, #101b45)' }}>
      <svg viewBox="0 0 1000 625" className="h-full w-full" fill="#dfeaff" stroke="#a9cbe6" strokeLinecap="round">
        {SNOW.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} stroke="none" fillOpacity={r > 6 ? 0.85 : 0.55} />
        ))}
        {FLAKES.map(([x, y, r]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${x}) scale(${r / 10})`} strokeWidth=".9" fill="none" opacity=".75">
            {ARMS.map((arm) => (
              <path key={arm} transform={arm} d="M0-10V10M-2.6-8.4L0-5.8L2.6-8.4M-2.6 8.4L0 5.8L2.6 8.4" />
            ))}
          </g>
        ))}
      </svg>
    </div>
    <svg
      data-part="mark"
      viewBox="0 0 48 48"
      className="absolute overflow-visible"
      style={{ left: u(144), top: u(57), width: u(130), height: u(130), transformOrigin: '50% 50%' }}
    >
      <circle data-part="coin" cx="24" cy="24" r="24" fill="#f8d98a" />
      <g data-part="box">
        <rect x="13" y="22" width="22" height="15" rx="1.8" fill="#1f3b78" />
        <rect x="22" y="22" width="4" height="15" fill="var(--ribbon)" />
      </g>
      <g data-part="lid">
        <path
          data-part="bow"
          d="M24 16.5c-2.2-4.6-7.6-5.4-7.6-2.2 0 2.4 4 2.6 7.6 2.2zM24 16.5c2.2-4.6 7.6-5.4 7.6-2.2 0 2.4-4 2.6-7.6 2.2z"
          fill="var(--ribbon)"
        />
        <rect x="11" y="16.5" width="26" height="6.5" rx="1.8" fill="#172d63" />
        <rect x="22" y="16.5" width="4" height="6.5" fill="var(--ribbon)" />
      </g>
    </svg>
    <svg viewBox="0 0 5461 800" className="absolute overflow-visible" style={{ left: u(296), top: u(80), width: u(560), height: u(82) }}>
      {LETTERS.map(({ d, x, gold }, i) => (
        <path key={x} data-part={`letter${i}`} d={d} fill={gold ? '#f3c25f' : '#ffffff'} />
      ))}
    </svg>
    <Laptop screen="name-draw_screen.webp" left={238} top={450} rim="#33363d" />
    <Phone screen="name-draw_phone.webp" left={664} top={290} />
  </SceneStage>
);

export default NameDrawScene;
