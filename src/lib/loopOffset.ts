/** How fast the line drifts on a still page, in pixels a second. */
export const BASE_SPEED = 45;
/** How many times faster it can get while the page scrolls. */
const MAX_BOOST = 5;
/** The scrolling speed, in pixels a second, at which it gets there. */
const FULL_BOOST_AT = 2000;

/** Where a looping line sits after `elapsed` milliseconds. It always moves left and wraps after one set, `width` wide. */
export const nextOffset = (offset: number, elapsed: number, scrollSpeed: number, width: number) => {
  if (width <= 0) return offset;
  const boost = 1 + (MAX_BOOST - 1) * Math.min(1, Math.abs(scrollSpeed) / FULL_BOOST_AT);
  // A tab left in the background comes back with a long gap, which must not show as a jump
  const seconds = Math.min(elapsed, 64) / 1000;
  return (offset - BASE_SPEED * boost * seconds) % width;
};
