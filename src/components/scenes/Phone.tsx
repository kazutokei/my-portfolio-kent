import React from 'react';
import { u } from './devices';

const W = 132;
const H = 278;

/** A phone standing in front of the laptop. Moved by `drawDevices`. */
const Phone: React.FC<{ screen: string; left: number; top: number }> = ({ screen, left, top }) => (
  <div className="absolute" style={{ left: u(left), top: u(top), width: u(W), height: u(H), perspective: u(900) }}>
    <div data-part="phone" className="relative h-full w-full transform-3d">
      <div
        className="absolute"
        style={{
          left: '-22%',
          right: '-22%',
          bottom: '-5%',
          height: '12%',
          background: 'radial-gradient(closest-side, rgba(0,0,0,.45), transparent)',
        }}
      />
      <div className="absolute inset-0 bg-[#4a4c52]" style={{ borderRadius: u(20), transform: `translateZ(${u(-9)})` }} />
      <div className="absolute inset-0 overflow-hidden bg-[#17181a]" style={{ borderRadius: u(20), padding: u(5) }}>
        <img
          src={`${import.meta.env.BASE_URL}${screen}`}
          alt=""
          className="h-full w-full object-cover object-top"
          style={{ borderRadius: u(15) }}
        />
      </div>
    </div>
  </div>
);

export default Phone;
