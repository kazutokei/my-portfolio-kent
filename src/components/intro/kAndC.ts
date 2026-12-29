import { lerp } from './timeline';

type Point = readonly [number, number];
type Shape = { path: string; points: Point[] };

const n = (v: number) => Math.round(v * 10) / 10;
const at = ([x, y]: Point) => `${n(x)} ${n(-y)}`;

export const K_WIDTH = 702;
export const C_WIDTH = 744;

/** The end of K's upper arm: its two corners at height `y`, on the lines the finished arm follows. */
const armEnd = (y: number): [Point, Point] => [
  [180 + (y - 395) * (335 / 325), y],
  [291 + (y - 374) * (369 / 346), y],
];

const armHeight = (k: number) => lerp(500, 720, k);

/** The corner the cursor pulls on K. */
export const kHandle = (k: number): Point => {
  const [, [x, y]] = armEnd(armHeight(k));
  return [x, -y];
};

/** K with its upper arm pulled out by `k`: 0 is a stub, 1 is the finished letter. */
export const kShape = (k: number): Shape => {
  const [inner, outer] = armEnd(armHeight(k));
  const corners: Point[] = [
    [74, 0], [74, 720], [180, 720], [180, 395], inner, outer,
    [291, 374], [680, 0], [531, 0], [180, 350], [180, 0],
  ];
  return {
    path: `M${corners.map(at).join('L')}Z`,
    points: corners.map(([x, y]) => [x, -y] as const),
  };
};

/** Right-hand half of C, from closed ring to finished letter, as [ring, letter] pairs. */
const TOP_OUTER = [[[484, 730], [474, 730]], [[646, 631], [608, 663]], [[739, 460], [693, 541]]] as const;
const TOP_INNER = [[[631, 477], [586, 545]], [[490, 640], [475, 640]]] as const;
const LOW_INNER = [[[490, 80], [475, 80]], [[631, 245], [588, 175]]] as const;
const LOW_OUTER = [[[739, 262], [694, 178]], [[646, 89], [608, 57]], [[484, -10], [475, -10]]] as const;

type Pair = readonly [Point, Point];
const mix = ([a, b]: Pair, k: number): Point => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

/** A smooth run of curves through control points, as fonts store them. */
const curve = (controls: Point[], end: Point) =>
  controls
    .map((c, i) => {
      const next = controls[i + 1];
      return `Q${at(c)} ${at(next ? [(c[0] + next[0]) / 2, (c[1] + next[1]) / 2] : end)}`;
    })
    .join('');

const ENDS = {
  topOuter: [[739, 363], [703, 460]],
  topInner: [[631, 363], [599, 460]],
  lowInner: [[631, 359], [600, 260]],
  lowOuter: [[739, 359], [705, 260]],
} as const;

/** The corner the cursor pulls on C. */
export const cHandle = (k: number): Point => {
  const [x, y] = mix(ENDS.topOuter, k);
  return [x, -y];
};

/** C pulled open by `k`: 0 is a closed ring, 1 is the finished letter. */
export const cShape = (k: number): Shape => {
  const topOuter = mix(ENDS.topOuter, k);
  const topInner = mix(ENDS.topInner, k);
  const lowInner = mix(ENDS.lowInner, k);
  const lowOuter = mix(ENDS.lowOuter, k);
  const run = (pairs: readonly Pair[]) => pairs.map((pair) => mix(pair, k));
  const path =
    `M${at([391, -10])}` +
    curve([[316, -10], [188, 45], [95, 144], [43, 280]], [43, 361]) +
    curve([[43, 442], [94, 577], [187, 676], [315, 730]], [390, 730]) +
    curve(run(TOP_OUTER), topOuter) +
    `L${at(topInner)}` +
    curve(run(TOP_INNER), [391, 640]) +
    curve([[320, 640], [211, 571], [151, 446]], [151, 361]) +
    curve([[151, 277], [212, 150], [320, 80]], [391, 80]) +
    curve(run(LOW_INNER), lowInner) +
    `L${at(lowOuter)}` +
    `${curve(run(LOW_OUTER), [391, -10])}Z`;
  const points: Point[] = [
    [391, -10], [43, 361], [390, 730], topOuter, topInner, [391, 640], [151, 361], [391, 80], lowInner, lowOuter,
  ];
  return { path, points: points.map(([x, y]) => [x, -y] as const) };
};
