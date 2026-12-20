import type { Part } from "../Diorama";
import { GAP, journey, resting, SHEET } from "./kit";

/**
 * End-to-end SaaS development.
 * Today: the product is a sketch on one sheet of paper.
 * With us: the data and the logic are built under it, the sketch becomes
 * the interface on top, and it ships.
 */
const SKETCH = [1.2, SHEET, 0.86] as const;
const SKETCH_AT = [-1.3, 0.25] as const;
const SKETCH_YAW = -8;

const STACK_X = 0.72;
const DATA = [1.5, 0.1, 1.06] as const;
const LOGIC = [1.4, 0.08, 0.96] as const;
/** Air between the layers while they hang apart, before they close up. */
const APART = 0.16;

const dataTop = DATA[1] + GAP;
const logicTop = dataTop + LOGIC[1] + GAP;
const sketchTop = logicTop + SHEET + GAP;

/** A layer grows out of the sketch, hangs above its place, then settles. */
const layer = (size: readonly [number, number, number], surface: number, apart: number, start: number) =>
  journey(
    { p: [SKETCH_AT[0], resting(size[1]) + 0.05, SKETCH_AT[1]], s: 0 },
    [start, start + 0.26, { p: [STACK_X, resting(size[1], surface) + apart, 0], lift: 0.2 }],
    [0.78, 0.9, { p: [STACK_X, resting(size[1], surface), 0] }],
  );

const data: Part = { size: DATA, face: "ink", edge: "lemon", keys: layer(DATA, 0, 0, 0.1) };
const logic: Part = { size: LOGIC, face: "stone", keys: layer(LOGIC, dataTop, APART, 0.24) };

/** The sketch and its three pencil strokes travel together onto the stack. */
const STROKES = [
  { size: [0.86, 0.008, 0.09], offset: [-0.08, -0.24] },
  { size: [0.5, 0.008, 0.3], offset: [-0.26, 0.08] },
  { size: [0.4, 0.008, 0.09], offset: [0.26, -0.02] },
] as const;

const yaw = (SKETCH_YAW * Math.PI) / 180;
const onSketch = (offset: readonly [number, number], centre: readonly [number, number], turned: number) =>
  [
    centre[0] + offset[0] * Math.cos(turned) + offset[1] * Math.sin(turned),
    centre[1] - offset[0] * Math.sin(turned) + offset[1] * Math.cos(turned),
  ] as const;

const sketchParts: Part[] = [{ size: SKETCH, offset: [0, 0] as const, face: "ivory" as const, raise: 0 }, ...STROKES.map((stroke) => ({ ...stroke, face: "stone" as const, raise: SHEET + GAP }))].map(
  ({ size, offset, face, raise }) => {
    const [fromX, fromZ] = onSketch(offset, SKETCH_AT, yaw);
    const [toX, toZ] = onSketch(offset, [STACK_X, 0], 0);
    const height = (surface: number) => resting(size[1], surface + raise);
    return {
      size,
      face,
      keys: journey(
        { p: [fromX, height(0), fromZ], r: [0, SKETCH_YAW, 0] },
        [0.42, 0.7, { p: [toX, height(logicTop) + APART * 2, toZ], lift: 0.32 }],
        [0.78, 0.9, { p: [toX, height(logicTop), toZ] }],
      ),
    };
  },
);

const SHIP = [0.3, 0.02, 0.16] as const;
const SHIP_AT = [STACK_X + 0.3, resting(SHIP[1], sketchTop), 0.26] as const;
const ship: Part = { size: SHIP, face: "lemon", keys: journey({ p: SHIP_AT, s: 0 }, [0.92, 1, { p: SHIP_AT }]) };

export const saas: Part[] = [data, logic, ...sketchParts, ship];
