import type { Part } from "../model";
import { appear, GAP, journey, piled, resting, riding, SHEET, topOf } from "./kit";

/**
 * Software integration.
 * Today: five tools sit apart, each a different make, and the same job is
 * written out for every one of them.
 * With us: the tools line up on one lemon rail and the job is entered once.
 */
const ROW_Z = -0.2;
const TOOLS = [
  { size: [0.62, 0.26, 0.46], x: -1.64, today: [-1.74, -0.86, 18] },
  { size: [0.54, 0.36, 0.42], x: -0.82, today: [-0.96, -0.3, -24] },
  { size: [0.66, 0.2, 0.5], x: 0, today: [0.08, -0.92, 9] },
  { size: [0.56, 0.3, 0.42], x: 0.82, today: [0.74, -0.22, 31] },
  { size: [0.62, 0.24, 0.48], x: 1.64, today: [1.7, -0.7, -14] },
] as const;

const COPIES = [
  { p: [-1.5, resting(SHEET), 0.78], r: [0, 12, 0] },
  { p: [-0.82, resting(SHEET), 1.0], r: [0, -20, 0] },
  { p: [0.06, resting(SHEET), 0.74], r: [0, 6, 0] },
  { p: [0.9, resting(SHEET), 1.02], r: [0, 25, 0] },
  { p: [1.7, resting(SHEET), 0.8], r: [0, -9, 0] },
] as const;
const PILE = [-1.78, 0.98] as const;

const RAIL = [4.2, 0.03, 0.14] as const;
const RAIL_Z = 0.42;
const RAIL_Y = resting(RAIL[1]);
const RAIL_BACK = RAIL_Z - RAIL[2] / 2;

const LABEL = [0.34, 0.008, 0.07] as const;
const CHIP = [0.18, 0.02, 0.18] as const;

/** Each tool carries a paper label, and lights a lemon chip once the job has reached it. */
const tools: Part[] = TOOLS.flatMap(({ size, x, today }, i) => {
  const y = resting(size[1]);
  const tool = journey({ p: [today[0], y, today[1]], r: [0, today[2], 0] }, [
    0.26 + i * 0.03,
    0.5 + i * 0.03,
    { p: [x, y, ROW_Z] },
  ]);
  return [
    { size, face: "stone", keys: tool },
    { size: LABEL, face: "ivory", keys: riding(tool, [0, size[2] / 2 - 0.09], size[1] / 2 + resting(LABEL[1])) },
    {
      size: CHIP,
      face: "lemon",
      keys: appear({ p: [x, resting(CHIP[1], topOf(size[1])), ROW_Z - 0.06] }, 0.74 + i * 0.04, 0.84 + i * 0.04),
    },
  ];
});

const copies: Part[] = COPIES.map((copy, i) => ({
  size: [0.3, SHEET, 0.4],
  face: "ivory",
  keys: journey(copy, [0.04 + i * 0.05, 0.2 + i * 0.05, { p: [PILE[0], piled(i), PILE[1]], lift: 0.22 + i * 0.07 }]),
}));

/** The rail draws out from its left end, and each tab from the rail towards its tool. */
const rail: Part = {
  size: RAIL,
  face: "lemon",
  keys: journey({ p: [-RAIL[0] / 2, RAIL_Y, RAIL_Z], s: [0, 1, 1] }, [0.52, 0.74, { p: [0, RAIL_Y, RAIL_Z] }]),
};

const tabs: Part[] = TOOLS.map(({ size, x }, i) => {
  const toolFront = ROW_Z + size[2] / 2;
  return {
    size: [0.12, RAIL[1], RAIL_BACK - toolFront - GAP * 2],
    face: "lemon",
    keys: journey({ p: [x, RAIL_Y, RAIL_BACK - GAP], s: [1, 1, 0] }, [
      0.6 + i * 0.03,
      0.72 + i * 0.03,
      { p: [x, RAIL_Y, (toolFront + RAIL_BACK) / 2] },
    ]),
  };
});

export const integration: Part[] = [...tools, ...copies, rail, ...tabs];
