import React from 'react';
import type { PreviewKind } from './siftQueue';

const LINE = '#3a3a3e';
const SOFT = '#2c2c2f';
const WAVE = [8, 14, 22, 12, 30, 44, 26, 38, 54, 32, 20, 42, 58, 36, 24, 46, 30, 16, 34, 22, 12, 26, 14, 8];

const DRAWINGS: Record<PreviewKind, React.ReactNode> = {
  text: (
    <>
      <rect x="20" y="16" width="46" height="6" rx="3" fill="#e5a93c" />
      {[96, 112, 78, 104, 60].map((width, i) => (
        <rect key={i} x="20" y={32 + i * 10} width={width} height="4" rx="2" fill={LINE} />
      ))}
    </>
  ),
  image: (
    <>
      <rect width="160" height="90" fill="#33475a" />
      <circle cx="118" cy="30" r="11" fill="#e5a93c" />
      <path d="M0 58 Q40 50 80 57 T160 54 V90 H0Z" fill="#22384a" />
      <path d="M0 40 L26 36 L48 52 L70 60 L92 90 H0Z" fill="#17212b" />
      <path d="M20 38 L22 18 H28 L30 38Z" fill="#ededed" />
      <rect x="22" y="13" width="6" height="5" fill="#e5a93c" />
    </>
  ),
  archive: (
    <>
      {[70, 92, 56, 80].map((width, i) => (
        <g key={i}>
          <rect x="20" y={14 + i * 17} width="10" height="10" rx="2.5" fill={i === 0 ? '#e5a93c' : LINE} />
          <rect x="38" y={17 + i * 17} width={width} height="4" rx="2" fill={LINE} />
        </g>
      ))}
    </>
  ),
  page: (
    <>
      <rect x="50" y="8" width="60" height="82" rx="2" fill="#ededed" />
      <rect x="57" y="16" width="46" height="26" fill="#a1a1a6" />
      {[46, 40, 46, 30].map((width, i) => (
        <rect key={i} x="57" y={50 + i * 8} width={width} height="3" rx="1.5" fill="#c4c4c8" />
      ))}
    </>
  ),
  audio: (
    <>
      {WAVE.map((height, i) => (
        <rect
          key={i}
          x={21 + i * 5}
          y={45 - height / 2}
          width="3"
          height={height}
          rx="1.5"
          fill={i < 9 ? '#e5a93c' : LINE}
        />
      ))}
    </>
  ),
};

/** Drawn stand-in for the file, so the demo downloads no images. */
const SiftPreview: React.FC<{ kind: PreviewKind }> = ({ kind }) => (
  <svg
    viewBox="0 0 160 90"
    preserveAspectRatio={kind === 'image' ? 'xMidYMid slice' : 'xMidYMid meet'}
    className="h-full w-full"
    style={{ backgroundColor: SOFT }}
    aria-hidden="true"
  >
    {DRAWINGS[kind]}
  </svg>
);

export default SiftPreview;
