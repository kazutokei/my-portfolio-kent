import { useLayoutEffect, useRef } from 'react';
import type { MotionValue } from 'framer-motion';

/** Moments of the intro, in seconds. */
export const AT = {
  kGrab: 0.45,
  kDone: 0.85,
  cGrab: 1.42,
  cDone: 1.8,
  pullBack: 1.92,
  wholeName: 2.32,
  /** "Build" is clicked: K and C lift out of the name, meet, and the logo is drawn. */
  build: 2.6,
  meet: 3,
  logo: 3.5,
  /** "Launch" is clicked. */
  click: 4.2,
  fly: 4.26,
  landed: 4.82,
  nameIn: 4.52,
  nameLanded: 5.2,
  /** The rest of the page comes in. */
  page: 4.9,
} as const;

export const END = 5.7;

export type Ease = (x: number) => number;

export const linear: Ease = (x) => x;
export const easeIn: Ease = (x) => x * x * x;
export const easeOut: Ease = (x) => 1 - Math.pow(1 - x, 4);
export const easeInOut: Ease = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeBack: Ease = (x) =>
  1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);

/** Eased 0 to 1 progress of `t` through the window [from, to]. */
export const seg = (t: number, from: number, to: number, ease: Ease = easeInOut) =>
  ease(Math.min(1, Math.max(0, (t - from) / (to - from))));

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Position along timed waypoints, eased between each pair. */
export const along = (
  t: number,
  stops: ReadonlyArray<readonly [time: number, x: number, y: number]>
): [number, number] => {
  let [, x, y] = stops[0];
  for (let i = 1; i < stops.length; i++) {
    const k = seg(t, stops[i - 1][0], stops[i][0]);
    x = lerp(x, stops[i][1], k);
    y = lerp(y, stops[i][2], k);
  }
  return [x, y];
};

export type Parts = Record<string, HTMLElement | SVGElement>;

/**
 * Redraws a scene whenever the clock moves. `draw` must be a module-level
 * function of time, so any frame can be reproduced from its timestamp alone.
 * Elements opt in with `data-part="name"`; the scene root is `parts.root`.
 */
export function useScene(
  clock: MotionValue<number>,
  draw: (parts: Parts, t: number) => void
) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const parts: Parts = { root };
    root
      .querySelectorAll<HTMLElement | SVGElement>('[data-part]')
      .forEach((el) => {
        parts[el.dataset.part as string] = el;
      });
    draw(parts, clock.get());
    return clock.on('change', (t) => draw(parts, t));
  }, [clock, draw]);

  return ref;
}
