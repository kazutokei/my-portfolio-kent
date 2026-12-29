import React from 'react';
import { easeBack, easeInOut, easeOut, lerp, linear, seg } from '../intro/timeline';
import type { Parts } from '../intro/timeline';
import Laptop from './Laptop';
import Phone from './Phone';
import SceneStage from './SceneStage';
import { CUTS, drawDevices, kickAt, lookAt, u } from './devices';
import { DOT, LETTERS, STEM } from './irequestBrand';

const draw = (parts: Parts, t: number) => {
  const look = lookAt(t);
  (parts.root as HTMLElement).style.backgroundColor = ['#fbb615', '#1d1a5b', '#fff8e8'][look];
  parts.stem.setAttribute('fill', ['#1d1a5b', '#fbb615', 'url(#irequest-stem)'][look]);
  parts.dot.setAttribute('fill', ['#ffffff', '#ffffff', '#fce321'][look]);
  parts.backdrop.style.opacity = String(seg(t, CUTS[2], 2.2, linear));

  // The stem shoots up, then the dot lands on it
  parts.stem.setAttribute('transform', `translate(0 ${(1 - seg(t, 0.05, 0.45, easeOut)) * 420})`);
  parts.dot.setAttribute('transform', `translate(0 ${(1 - seg(t, 0.4, 0.85, easeBack)) * -380})`);

  // The big "i" shrinks into its place, then the rest of the word slides out from behind it
  const settle = seg(t, 1.4, 1.9, easeInOut);
  const scale = lerp(3.3, 1, settle) + kickAt(t);
  parts.i.setAttribute(
    'transform',
    `translate(${lerp(964, 46, settle)} ${lerp(612, 157, settle)}) scale(${scale}) translate(-46 -157)`
  );
  LETTERS.forEach((_, n) => {
    const late = (LETTERS.length - 1 - n) * 0.05;
    parts[`letter${n}`].setAttribute('transform', `translate(${(1 - seg(t, 1.8 + late, 2.3 + late, easeOut)) * -1900} 0)`);
  });
  drawDevices(parts, t);
};

/** iREQUEST: the "i" pulls the rest of the name out from behind itself. */
const IRequestScene: React.FC = () => (
  <SceneStage app="iREQUEST" label="document requests, open on a laptop and a phone" draw={draw}>
    <svg data-part="backdrop" viewBox="0 0 1000 625" className="absolute inset-0 h-full w-full" fill="#fbb615">
      <path d="M0 0H430L300 210L0 260Z" fillOpacity=".08" />
      <path d="M560 0H1000V250L620 200Z" fillOpacity=".12" />
      <path d="M640 34L1000 20V70L650 78ZM655 112L1000 108V156L664 152Z" fillOpacity=".1" />
      <path d="M0 500Q260 430 520 505T1000 455V625H0Z" fillOpacity=".14" />
      <path d="M0 565Q300 510 600 570T1000 545V625H0Z" fillOpacity=".14" />
    </svg>
    <svg viewBox="100 0 1829 333" className="absolute overflow-hidden" style={{ left: u(141.5), top: u(58), width: u(758.5), height: u(138.1) }}>
      <defs>
        <linearGradient id="irequest-word" gradientUnits="userSpaceOnUse" x1="0" y1="28" x2="0" y2="308">
          <stop stopColor="#2c2686" />
          <stop offset="1" stopColor="#120d36" />
        </linearGradient>
      </defs>
      {LETTERS.map((d, n) => (
        <path key={d} data-part={`letter${n}`} d={d} fillRule="evenodd" fill="url(#irequest-word)" />
      ))}
    </svg>
    <svg viewBox="0 0 1929 333" className="absolute overflow-visible" style={{ left: u(100), top: u(58), width: u(800), height: u(138.1) }}>
      <defs>
        <linearGradient id="irequest-stem" gradientUnits="userSpaceOnUse" x1="0" y1="90" x2="0" y2="308">
          <stop stopColor="#fdd51f" />
          <stop offset="1" stopColor="#f99f14" />
        </linearGradient>
      </defs>
      <g data-part="i">
        <path data-part="stem" d={STEM} />
        <path data-part="dot" d={DOT} />
      </g>
    </svg>
    <Laptop screen="irequest_screen.webp" left={238} top={450} />
    <Phone screen="irequest_phone.webp" left={664} top={290} />
  </SceneStage>
);

export default IRequestScene;
