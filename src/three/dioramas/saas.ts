import type { Part } from "../model";
import { appear, journey, resting, riding, SHEET, topOf } from "./kit";

/**
 * End-to-end SaaS development.
 * Today: the product is a sketch on one sheet of paper.
 * With us: the data and the logic are built under it, the sketch becomes
 * the interface on top, and it ships.
 */
const SKETCH = [1.3, SHEET, 0.92] as const;
const SKETCH_AT = [-1, 0.24] as const;
const SKETCH_YAW = -8;

const STACK_X = 0.66;
const DATA = [1.62, 0.12, 1.14] as const;
const LOGIC = [1.5, 0.09, 1.04] as const;
/** Air between the layers while they hang apart, before they close up. */
const APART = 0.16;

const RULE = [1.1, 0.006, 0.05] as const;
const dataTop = topOf(DATA[1]);
const logicTop = topOf(LOGIC[1], dataTop);
const rulesTop = topOf(RULE[1], logicTop);
/** The sketch lifts clear of everything before it crosses to the stack. */
const CLEAR = 0.62;

/** How long a layer takes to fly from the sketch to its place over the stack. */
const FLIGHT = 0.26;
/** When the logic layer leaves the sketch. */
const LOGIC_LEAVES = 0.24;
/** When everything hanging over the stack closes up. */
const CLOSES = [0.78, 0.9] as const;

/** A layer grows out of the sketch, hangs above its place, then settles. */
const layer = (size: readonly [number, number, number], surface: number, apart: number, start: number) =>
  journey(
    { p: [SKETCH_AT[0], resting(size[1]) + 0.05, SKETCH_AT[1]], s: 0 },
    [start, start + FLIGHT, { p: [STACK_X, resting(size[1], surface) + apart, 0], lift: 0.2 }],
    [...CLOSES, { p: [STACK_X, resting(size[1], surface), 0] }],
  );

const data: Part = { size: DATA, face: "ink", edge: "lemon", keys: layer(DATA, 0, 0, 0.1) };
const logic: Part = { size: LOGIC, face: "stone", keys: layer(LOGIC, dataTop, APART, LOGIC_LEAVES) };
/**
 * Rows on the logic layer, so it reads as rules and not a blank slab. They
 * are printed once the layer hangs in its place, then settle with it.
 */
const rules: Part[] = [-0.3, 0, 0.3].map((z) => ({
  size: RULE,
  face: "ink",
  keys: appear({ p: [STACK_X, resting(RULE[1], logicTop) + APART, z] }, LOGIC_LEAVES + FLIGHT, LOGIC_LEAVES + FLIGHT + 0.06, [
    ...CLOSES,
    { p: [STACK_X, resting(RULE[1], logicTop), z] },
  ]),
}));

const sketch: Part = {
  size: SKETCH,
  face: "ivory",
  keys: journey(
    { p: [SKETCH_AT[0], resting(SHEET), SKETCH_AT[1]], r: [0, SKETCH_YAW, 0] },
    [0.42, 0.52, { p: [SKETCH_AT[0], CLEAR, SKETCH_AT[1]], r: [0, SKETCH_YAW, 0] }],
    [0.52, 0.72, { p: [STACK_X, CLEAR, 0] }],
    [...CLOSES, { p: [STACK_X, resting(SHEET, rulesTop), 0] }],
  ),
};

/** The pencil strokes of the sketch, which travel with it and end up as the interface. */
const STROKES = [
  { size: [0.92, 0.008, 0.09], offset: [-0.1, -0.27] },
  { size: [0.52, 0.008, 0.34], offset: [-0.3, 0.06] },
  { size: [0.44, 0.008, 0.09], offset: [0.28, -0.06] },
  { size: [0.44, 0.008, 0.09], offset: [0.28, 0.1] },
] as const;

const strokes: Part[] = STROKES.map(({ size, offset }) => ({
  size,
  face: "stone",
  keys: riding(sketch.keys, offset, SHEET, size[1]),
}));

const SHIP = [0.3, 0.02, 0.16] as const;
const ship: Part = {
  size: SHIP,
  face: "lemon",
  keys: appear({ p: [STACK_X + 0.35, resting(SHIP[1], topOf(SHEET, rulesTop)), 0.28] }, 0.92, 1),
};

export const saas: Part[] = [data, logic, ...rules, sketch, ...strokes, ship];
