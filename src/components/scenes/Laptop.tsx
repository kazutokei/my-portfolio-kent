import React from 'react';
import { u } from './devices';

const W = 366;
const H = 229;
const DEPTH = 231;
const THICK = 9;
const FLAT = 'rotateX(90deg)';

const metal = 'absolute left-0 top-0 backface-hidden';

interface LaptopProps {
  screen: string;
  left: number;
  /** Where the hinge sits */
  top: number;
  /** Colour of the frame around the screen */
  rim?: string;
}

/** A laptop built from flat panels in 3D. Moved by `drawDevices`. */
const Laptop: React.FC<LaptopProps> = ({ screen, left, top, rim = '#1b1c1f' }) => (
  <div
    className="absolute"
    style={{ left: u(left), top: u(top), width: u(W), height: 0, perspective: u(1500), perspectiveOrigin: '50% -10cqw' }}
  >
    <div data-part="laptop" className="relative transform-3d" style={{ width: u(W), transformOrigin: '50% 0' }}>
      <div
        data-part="shadow"
        className="absolute"
        style={{
          left: u(-50),
          top: u(THICK),
          width: u(W + 100),
          height: u(DEPTH + 50),
          transformOrigin: '0 0',
          transform: FLAT,
          background: 'radial-gradient(closest-side, rgba(60,40,0,.42) 55%, transparent)',
        }}
      />
      {/* Base: top, front edge and left edge */}
      <div
        className="absolute left-0 top-0 bg-[#3b3d42]"
        style={{ width: u(W), height: u(DEPTH), borderRadius: `0 0 ${u(10)} ${u(10)}`, transformOrigin: '0 0', transform: FLAT }}
      >
        <div
          className="absolute"
          style={{
            left: '7%',
            right: '7%',
            top: '8%',
            height: '50%',
            borderRadius: u(4),
            background: `repeating-linear-gradient(90deg, transparent 0 ${u(22)}, #3b3d42 ${u(22)} ${u(25)}), repeating-linear-gradient(#232428 0 ${u(21)}, #3b3d42 ${u(21)} ${u(25)})`,
          }}
        />
        <div className="absolute bg-[#34363a]" style={{ left: '33%', right: '33%', top: '64%', height: '29%', borderRadius: u(5) }} />
      </div>
      <div
        className={`${metal} bg-[#1f2023]`}
        style={{ width: u(W), height: u(THICK), borderRadius: `0 0 ${u(5)} ${u(5)}`, transform: `translateZ(${u(DEPTH)})` }}
      />
      <div
        className={`${metal} bg-[#2a2b2f]`}
        style={{ width: u(DEPTH), height: u(THICK), transformOrigin: '0 0', transform: 'rotateY(-90deg)' }}
      />
      {/* Lid */}
      <div data-part="lid" className="absolute left-0 transform-3d" style={{ top: u(-H), width: u(W), height: u(H), transformOrigin: '50% 100%' }}>
        <div className="absolute inset-0 overflow-hidden backface-hidden" style={{ borderRadius: u(12), padding: u(6), backgroundColor: rim }}>
          <img
            data-part="screen"
            src={`${import.meta.env.BASE_URL}${screen}`}
            alt=""
            className="h-full w-full object-cover object-top"
            style={{ borderRadius: u(7) }}
          />
        </div>
        <div
          className="absolute inset-0 bg-[#44464c] backface-hidden"
          style={{ borderRadius: u(12), transform: 'rotateY(180deg)' }}
        />
      </div>
    </div>
  </div>
);

export default Laptop;
