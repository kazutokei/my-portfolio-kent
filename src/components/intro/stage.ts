/** Where the intro has to land: real spots on the page behind it, in screen pixels. */
export interface Stage {
  w: number;
  h: number;
  /** Middle of the menu's logo, and its size. */
  logo: { x: number; y: number; size: number };
  /** Each letter of the heading, spaces left out. */
  name: { x: number; baseline: number; size: number }[];
  /** Where the portrait's own cursor rests. */
  cursor: { x: number; y: number };
}

/** Instrument Sans: the top of a line of text sits this far above its baseline, in ems. */
const ASCENT = 0.97;

let cached: Stage | null = null;

const measureName = (heading: Element | null): Stage['name'] => {
  const text = heading?.firstChild;
  if (!heading || !(text instanceof Text)) return [];
  const size = parseFloat(getComputedStyle(heading).fontSize);
  const range = document.createRange();
  return [...text.data].flatMap((char, i) => {
    if (char === ' ') return [];
    range.setStart(text, i);
    range.setEnd(text, i + 1);
    const box = range.getBoundingClientRect();
    return [{ x: box.left, baseline: box.top + ASCENT * size, size }];
  });
};

export const getStage = (): Stage => {
  if (cached) return cached;
  const w = document.documentElement.clientWidth;
  const h = window.innerHeight;
  const logo = document.querySelector('[data-nav-logo]')?.getBoundingClientRect();
  const portrait = document.querySelector('[data-portrait]')?.getBoundingClientRect();
  cached = {
    w,
    h,
    logo: logo
      ? { x: logo.left + logo.width / 2, y: logo.top + logo.height / 2, size: logo.width }
      : { x: 40, y: 40, size: 24 },
    name: measureName(document.querySelector('[data-hero-name]')),
    cursor: portrait
      ? { x: portrait.left + portrait.width * 0.7, y: portrait.top + portrait.height * 0.72 }
      : { x: w, y: h },
  };
  return cached;
};

/** Call when the page behind may have moved. */
export const forgetStage = () => {
  cached = null;
};

/** The big logo's middle and size, before it flies off. */
export const bigLogo = ({ w, h }: Stage) => ({ x: w / 2, y: h * 0.45, size: Math.min(w, h) * 0.3 });

/** Width of one step in the toolbar. */
export const STEP_W = 80;

/** Middle of a step in the toolbar, which sits above Skip where there is no room beside it. */
export const toolbarStep = ({ w, h }: Stage, step: number) => ({
  x: w / 2 + (step - 1) * STEP_W,
  y: h - (w < 640 ? 116 : 46),
});
