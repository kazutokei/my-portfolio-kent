import { C_WIDTH, K_WIDTH, cHandle, kHandle } from './kAndC';
import { LETTERS, SPACE } from './letters';
import type { Stage } from './stage';
import { AT, easeBack, easeInOut, lerp, seg } from './timeline';

export const NAME = 'Kent John Chavo';
const TRACKING = -30;

/** Every letter with where it starts along the name, in font units. */
export const NAME_LETTERS = (() => {
  let x = 0;
  return [...NAME].flatMap((char) => {
    const from = x;
    const width =
      char === ' ' ? SPACE : char === 'K' ? K_WIDTH : char === 'C' ? C_WIDTH : LETTERS[char].width;
    x += width + TRACKING;
    return char === ' ' ? [] : [{ char, x: from }];
  });
})();

const NAME_WIDTH = NAME_LETTERS.at(-1)!.x + LETTERS.o.width;
const C_X = NAME_LETTERS.find(({ char }) => char === 'C')!.x;

/** How far each letter has been put right by the cursor. */
export const kFixed = (t: number) => seg(t, AT.kGrab, AT.kDone, easeBack);
export const cFixed = (t: number) => seg(t, AT.cGrab, AT.cDone, easeInOut);

/** Looking at font-unit point `x, y` with `scale` pixels to the unit. */
export const camera = (t: number, { w, h }: Stage) => {
  // Narrow screens keep room beside the letter for the cursor
  const room = w < 640 ? 0.76 : 0.88;
  const onK = Math.min((h * 0.84) / 720, (w * room) / 620);
  const onC = Math.min((h * 0.78) / 740, (w * room) / 700);
  const whole = Math.min((w * 0.84) / NAME_WIDTH, (h * 0.24) / 720);
  const glide = seg(t, AT.kDone + 0.1, AT.cGrab - 0.06);
  const back = seg(t, AT.pullBack, AT.wholeName);
  // Pulls back a little on the way over, and keeps creeping in while a letter is worked on
  const dip = 1 - 0.5 * Math.sin(Math.PI * glide);
  const creep = 1 + 0.035 * (t < AT.cGrab ? t : t - AT.cGrab);
  const close = lerp(onK, onC, glide) * dip * creep;
  return {
    x: lerp(lerp(367, C_X + 391, glide), NAME_WIDTH / 2, back),
    y: lerp(-360, -330, back),
    // Zooming evenly means changing the scale by ratio, not by amount
    scale: close * Math.pow(whole / close, back),
  };
};

const toScreen = (t: number, stage: Stage, x: number, y: number) => {
  const cam = camera(t, stage);
  return { x: stage.w / 2 + (x - cam.x) * cam.scale, y: stage.h / 2 + (y - cam.y) * cam.scale };
};

export const kCorner = (t: number, stage: Stage) => {
  const [x, y] = kHandle(kFixed(t));
  return toScreen(t, stage, x, y);
};

export const cCorner = (t: number, stage: Stage) => {
  const [x, y] = cHandle(cFixed(t));
  return toScreen(t, stage, C_X + x, y);
};
