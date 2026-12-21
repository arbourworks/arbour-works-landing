/**
 * Scroll maths shared by the page and the 3D scenes.
 * Everything here is pure, so the two sides cannot drift apart.
 */

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Where `value` sits between `start` and `end`, clamped to 0..1. */
export const remap = (value: number, start: number, end: number) =>
  clamp01((value - start) / (end - start));

export const smoothstep = (value: number, start: number, end: number) => {
  const t = remap(value, start, end);
  return t * t * (3 - 2 * t);
};

type Box = Pick<DOMRect, "top" | "height">;
export type Viewport = { width: number; height: number };

/** 0 when the box enters the bottom of the viewport, 1 when it has left the top. */
export const progressThroughViewport = (box: Box, viewportHeight: number) =>
  clamp01((viewportHeight - box.top) / (viewportHeight + box.height));

/**
 * How many of its own heights a box has risen into the viewport: 0 as its top
 * enters, 1 once it is wholly in view, more as it climbs. It reaches past 1
 * even for a box near the end of the page, which can never reach the top.
 */
export const heightsIntoViewport = (box: Box, viewportHeight: number) =>
  (viewportHeight - box.top) / box.height;

/** The brand kit's mobile breakpoint. Below it the model is pinned above the text, not beside it. */
const NARROW_BELOW = 768;
/** How far down the viewport the eye reads. Lower on a narrow screen, where the pinned model takes the top. */
const READ_LINE = { narrow: 0.7, wide: 0.5 };

/** A service block's progress: 0 when its top reaches the reading line, 1 when its bottom does. */
export const progressPastReadLine = (box: Box, viewport: Viewport) => {
  const line = viewport.width < NARROW_BELOW ? READ_LINE.narrow : READ_LINE.wide;
  return clamp01((viewport.height * line - box.top) / box.height);
};

/**
 * What a service block's progress drives, in order. As the block arrives the
 * bench slides its model in. The model rests in its "today" state while the
 * example is read, plays while the steps are read, then rests finished.
 */
const ARRIVED = 0.15;
const BLOCK_PLAY_FROM = 0.42;
const BLOCK_PLAY_TO = 0.9;

/** The moment of a model's story, 0 (today) to 1 (with us), for its block's progress. */
export const morphOf = (blockProgress: number) => remap(blockProgress, BLOCK_PLAY_FROM, BLOCK_PLAY_TO);

/**
 * A model on a plate of its own plays over three quarters of its frame's
 * height. It starts when the frame is nearly half in view, so even a frame
 * near the end of the page gets far enough to finish.
 */
const PLATE_PLAY_FROM = 0.45;
const PLATE_PLAY_OVER = 0.75;

/**
 * The moment of a plate's model, from how many heights its frame has risen
 * into the viewport (see `heightsIntoViewport`) and how many it has risen
 * with the page scrolled to the top. A plate already in the first screen
 * starts from where it rests there, so it opens unplayed.
 */
export const plateMoment = (risen: number, risenAtTop: number) => {
  const from = Math.max(PLATE_PLAY_FROM, risenAtTop);
  return remap(risen, from, from + PLATE_PLAY_OVER);
};

/**
 * Position of the bench, in models, for the progress of every block in order.
 * Each block after the first slides the bench on by one as it arrives.
 */
export const benchPosition = (blockProgress: readonly number[]) =>
  blockProgress.slice(1).reduce((position, progress) => position + smoothstep(progress, 0, ARRIVED), 0);

/** Index of the step a model is on, or -1 before it has started. */
export const stepAt = (morph: number, stepCount: number) =>
  morph > 0 ? Math.min(Math.floor(morph * stepCount), stepCount - 1) : -1;
