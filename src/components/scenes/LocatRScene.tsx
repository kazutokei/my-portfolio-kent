import React from 'react';
import { easeBack, easeInOut, easeOut, lerp, linear, seg } from '../intro/timeline';
import type { Parts } from '../intro/timeline';
import Laptop from './Laptop';
import SceneStage from './SceneStage';
import { CUTS, drawDevices, kickAt, lookAt, u } from './devices';
import { AMBER, BLOCKS, LETTERS, NAVY, PIN } from './locatrBrand';

const draw = (parts: Parts, t: number) => {
  const look = lookAt(t);
  const root = parts.root as HTMLElement;
  root.style.backgroundColor = [AMBER, NAVY, '#fff6e2'][look];
  root.style.setProperty('--main', look === 1 ? '#ffffff' : NAVY);
  root.style.setProperty('--accent', look === 0 ? '#ffffff' : AMBER);
  parts.backdrop.style.opacity = String(seg(t, CUTS[2], 2.2, linear));

  // The blocks slide together into the mark
  BLOCKS.forEach(({ id, from }, i) => {
    const k = seg(t, 0.08 + i * 0.09, 0.55 + i * 0.09, easeOut);
    const off = (1 - k) * 1900;
    parts[id].setAttribute('transform', `translate(${from[0] * off} ${from[1] * off})`);
  });

  // It starts large in the middle, kicks on each colour cut, then settles beside the name
  const settle = seg(t, 1.4, 1.95, easeInOut);
  parts.mark.style.transform = `translate(${u(lerp(262, 0, settle))}, ${u(lerp(192, 0, settle))}) scale(${lerp(2.95, 1, settle) + kickAt(t)})`;

  LETTERS.forEach((_, i) => {
    const k = seg(t, 1.78 + i * 0.055, 2.15 + i * 0.055, easeOut);
    parts[`letter${i}`].setAttribute('transform', `translate(0 ${(1 - k) * 340})`);
  });
  parts.pin.setAttribute('transform', `translate(0 ${(1 - seg(t, 2.1, 2.5, easeBack)) * -330})`);
  parts.sub.style.transform = `translateY(${(1 - seg(t, 2.1, 2.5, easeOut)) * 115}%)`;

  drawDevices(parts, t);
};

/** LocatR: the logo's blocks slide together. */
const LocatRScene: React.FC = () => (
  <SceneStage
    app="LocatR"
    label="Student Record Locator System, with the app's home screen open on a laptop"
    draw={draw}
  >
    {/* A pale building, as in the original picture */}
    <svg data-part="backdrop" viewBox="0 0 1000 625" className="absolute inset-0 h-full w-full" fill="#fbb615">
      <path d="M430 0H1000V96L470 150Z" fillOpacity=".13" />
      <path d="M500 36L1000 0V40L510 88Z" fillOpacity=".12" />
      <path d="M560 172L1000 128V300L590 316Z" fillOpacity=".08" />
      <path d="M0 470Q250 400 520 470T1000 430V625H0Z" fillOpacity=".12" />
      <path d="M0 540Q300 490 600 545T1000 520V625H0Z" fillOpacity=".12" />
    </svg>

    <div data-part="mark" className="absolute" style={{ left: u(171), top: u(55), width: u(133.7), height: u(130), transformOrigin: '50% 50%' }}>
      <svg viewBox="90 35 608 591" className="h-full w-full overflow-visible">
        {BLOCKS.map(({ id, d, amber }) => (
          <path key={id} data-part={id} d={d} fill={amber ? 'var(--accent)' : 'var(--main)'} />
        ))}
      </svg>
    </div>

    <svg viewBox="880 170 1530 320" className="absolute overflow-hidden" style={{ left: u(329), top: u(46), width: u(500), height: u(104.6) }}>
      {LETTERS.map(({ d, amber }, i) => (
        <path key={d} data-part={`letter${i}`} d={d} fillRule="evenodd" fill={amber ? AMBER : NAVY} />
      ))}
      <path data-part="pin" d={PIN} fillRule="evenodd" fill={AMBER} />
    </svg>
    <div className="absolute overflow-hidden" style={{ left: u(330), top: u(155), width: u(520) }}>
      <p data-part="sub" className="font-semibold leading-[1.3] tracking-[-0.01em] text-[#1a1851]" style={{ fontSize: u(32) }}>
        Student Record Locator System
      </p>
    </div>

    <Laptop screen="locatr_screen.webp" left={262} top={456} />
  </SceneStage>
);

export default LocatRScene;
