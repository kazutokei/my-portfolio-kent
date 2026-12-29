import { easeBack, easeIn, easeInOut, easeOut, lerp, seg } from '../intro/timeline';
import type { Parts } from '../intro/timeline';

/** When the brand colours cut from first to second to final, and when the scene is over. */
export const CUTS = [0, 1.05, 1.3] as const;
export const END = 4.4;

/** Which of the three colour looks applies at `t` */
export const lookAt = (t: number) => (t < CUTS[1] ? 0 : t < CUTS[2] ? 1 : 2);

/** Extra scale that jolts the mark on each colour cut */
export const kickAt = (t: number) => {
  const look = lookAt(t);
  return look ? (1 - seg(t, CUTS[look], CUTS[look] + 0.22, easeOut)) * 0.08 : 0;
};

/** Scenes are laid out on a stage 1000 units wide, whatever its real size. */
export const u = (units: number) => `${units / 10}cqw`;

/** The laptop drops in closed and opens; a phone, where there is one, then rises beside it. */
export const drawDevices = (parts: Parts, t: number) => {
  const drop = seg(t, 2.75, 3.3, easeOut);
  const open = seg(t, 3.15, 3.95, easeInOut);
  parts.laptop.style.visibility = t > 2.75 ? 'visible' : 'hidden';
  parts.laptop.style.transform = `translateY(${u((1 - drop) * -520)}) rotateX(${lerp(-30, -11, open)}deg) rotateY(${lerp(8, 27, open)}deg)`;
  parts.lid.style.transform = `rotateX(${lerp(-87, 8, open)}deg)`;
  parts.screen.style.opacity = String(seg(t, 3.6, 4, easeIn));
  parts.shadow.style.opacity = String(drop);
  if (!parts.phone) return;
  const rise = seg(t, 3.5, 4.15, easeBack);
  parts.phone.style.visibility = t > 3.5 ? 'visible' : 'hidden';
  parts.phone.style.transform = `translateY(${u((1 - rise) * 380)}) rotateY(${lerp(-50, -16, rise)}deg) rotateZ(${lerp(8, 0, rise)}deg)`;
};
