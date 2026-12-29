import React from 'react';
import { easeBack, easeInOut, easeOut, lerp, linear, seg } from '../intro/timeline';
import type { Parts } from '../intro/timeline';
import Laptop from './Laptop';
import Phone from './Phone';
import SceneStage from './SceneStage';
import { CUTS, drawDevices, kickAt, lookAt, u } from './devices';
import { WORD } from './alistoBrand';

const BLUE = '#007bff';
const GREEN = '#34c759';

/** Uncovers a shape along its mask's stroke; the mask comes off once it is whole. */
const trace = (parts: Parts, name: string, k: number) => {
  parts[`${name}Pen`].style.strokeDashoffset = String(1 - k);
  parts[name].setAttribute('mask', k < 1 ? `url(#alisto-${name})` : 'none');
  parts[name].style.visibility = k > 0 ? 'visible' : 'hidden';
};

const draw = (parts: Parts, t: number) => {
  const look = lookAt(t);
  (parts.root as HTMLElement).style.backgroundColor = [BLUE, GREEN, '#e6f3ff'][look];
  parts.peak.setAttribute('fill', look === 2 ? BLUE : '#ffffff');
  parts.check.setAttribute('fill', [GREEN, BLUE, GREEN][look]);

  const drift = 1 - seg(t, CUTS[2], 2.4, easeOut);
  parts.backdrop.style.opacity = String(seg(t, CUTS[2], 1.9, linear));
  parts.cloudLeft.setAttribute('transform', `translate(${drift * -420} 0)`);
  parts.cloudRight.setAttribute('transform', `translate(${drift * 420} 0)`);

  // Drawn like handwriting: the A, then the tick through it
  trace(parts, 'peak', seg(t, 0.05, 0.6, easeInOut));
  trace(parts, 'check', seg(t, 0.55, 0.98, easeInOut));

  const settle = seg(t, 1.4, 1.95, easeInOut);
  parts.mark.style.transform = `translate(${u(lerp(264, 0, settle))}, ${u(lerp(192, 0, settle))}) scale(${lerp(2.9, 1, settle) + kickAt(t)})`;

  // Letters pop up from the line they stand on; the two green accents drop in last
  WORD.forEach(({ x, green }, i) => {
    const at = green ? 2.25 : 1.8 + i * 0.06;
    const k = seg(t, at, at + 0.4, easeBack);
    parts[`letter${i}`].setAttribute('transform', green ? `translate(0 ${(1 - k) * -520})` : `translate(${x} 452) scale(${k}) translate(${-x} -452)`);
  });
  drawDevices(parts, t);
};

/** AListō: the A and its tick are drawn in one go, like checking off a task. */
const AlistoScene: React.FC = () => (
  <SceneStage app="AListō" label="the to-do app, open on a laptop and a phone" draw={draw}>
    <div data-part="backdrop" className="absolute inset-0" style={{ background: 'linear-gradient(#cfe7ff, #f1f8ff 70%)' }}>
      <svg viewBox="0 0 1000 625" className="h-full w-full">
        <g data-part="cloudLeft">
          <path d="M-20 625V470a85 85 0 0 1 120-60 110 110 0 0 1 200 40 80 80 0 0 1 110 80 60 60 0 0 1 50 95Z" fill="#ffffff" fillOpacity=".6" />
          <path d="M-20 625V545a70 70 0 0 1 110-20 80 80 0 0 1 140 30 50 50 0 0 1 70 70Z" fill="#ffffff" />
        </g>
        <g data-part="cloudRight">
          <path d="M1020 625V400a95 95 0 0 0-130-50 120 120 0 0 0-205 65 80 80 0 0 0-95 85 70 70 0 0 0-50 125Z" fill="#ffffff" fillOpacity=".6" />
          <path d="M1020 625V520a80 80 0 0 0-120 0 85 85 0 0 0-140 40 50 50 0 0 0-70 65Z" fill="#ffffff" />
        </g>
      </svg>
    </div>
    <svg
      data-part="mark"
      viewBox="55 260 510 390"
      className="absolute overflow-visible"
      style={{ left: u(156), top: u(58), width: u(160), height: u(122.4), transformOrigin: '50% 50%' }}
    >
      <defs>
        <mask id="alisto-peak" maskUnits="userSpaceOnUse" x="0" y="200" width="620" height="520">
          <path data-part="peakPen" d="M90 690L215 440C270 320 320 270 375 370C430 480 440 620 540 630" pathLength="1" strokeDasharray="1 1" fill="none" stroke="#fff" strokeWidth="150" />
        </mask>
        <mask id="alisto-check" maskUnits="userSpaceOnUse" x="0" y="200" width="620" height="520">
          <path data-part="checkPen" d="M20 440Q120 440 170 510L235 580Q260 605 300 560L590 230" pathLength="1" strokeDasharray="1 1" fill="none" stroke="#fff" strokeWidth="170" />
        </mask>
      </defs>
      <path
        data-part="peak"
        d="M184 463L229 370C258 312 304 300 340 352C385 420 430 590 493 627C440 660 390 640 367 580C345 520 320 405 274 385L221 495ZM144 545L181 577L150 644H97Z"
      />
      <path
        data-part="check"
        d="M62 460C100 440 138 438 165 460L245 530Q259 543 274 531L321 487L340 539L296 594C278 617 248 619 228 601ZM388 424L512 300Q532 280 556 267L404 459Z"
      />
    </svg>
    <svg viewBox="0 -20 1866 479" className="absolute overflow-hidden" style={{ left: u(344), top: u(51), width: u(500), height: u(128.3) }}>
      {WORD.map(({ d, green }, i) => (
        <path key={d} data-part={`letter${i}`} d={d} fillRule="evenodd" fill={green ? GREEN : BLUE} />
      ))}
    </svg>
    <Laptop screen="alisto_screen.webp" left={238} top={450} />
    <Phone screen="alisto_phone.webp" left={664} top={290} />
  </SceneStage>
);

export default AlistoScene;
