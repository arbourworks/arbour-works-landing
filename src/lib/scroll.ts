/**
 * Scroll maths shared by the page and the 3D scenes.
 * Everything here is pure so the two sides cannot drift apart.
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

/**
 * Fraction of the viewport height, from the top, where reading happens.
 * A block starts playing when its top crosses this line.
 */
const READ_LINE = 0.66;

/** 0 when the box's top reaches the read line, 1 when its bottom does. */
export const progressPastLine = (box: Box, viewportHeight: number) =>
  clamp01((viewportHeight * READ_LINE - box.top) / box.height);

/** 0 when the box enters the bottom of the viewport, 1 when it has left the top. */
export const progressThroughViewport = (box: Box, viewportHeight: number) =>
  clamp01((viewportHeight - box.top) / (viewportHeight + box.height));

/**
 * The part of a service block's scroll during which its model moves from
 * "today" to "with us". Before it the model rests, after it the bench pans on.
 */
const MORPH_START = 0.14;
const MORPH_END = 0.74;
const PAN_START = 0.86;

export const morphOf = (blockProgress: number) =>
  remap(blockProgress, MORPH_START, MORPH_END);

/**
 * Position of the bench, in models, for the summed progress of all blocks.
 * It rests on a whole number while a model plays, then slides to the next.
 */
export const benchPosition = (summedProgress: number, modelCount: number) => {
  const index = Math.min(Math.floor(summedProgress), modelCount - 1);
  const within = summedProgress - index;
  return Math.min(index + smoothstep(within, PAN_START, 1), modelCount - 1);
};

/** Index of the step a model is on, for `stepCount` steps. */
export const stepAt = (morph: number, stepCount: number) =>
  Math.min(Math.floor(morph * stepCount), stepCount - 1);

/** Snap a morph value to its step. Used when motion is reduced. */
export const snapToStep = (morph: number, stepCount: number) =>
  Math.round(morph * stepCount) / stepCount;
