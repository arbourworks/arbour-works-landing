import type { Part } from "../Diorama";
import { GAP, journey, piled, resting, SHEET } from "./kit";

/**
 * Software integration.
 * Today: five tools sit apart and the same job is written out for each.
 * With us: the tools line up on one lemon rail and the job is entered once.
 */
const TOOL = [0.62, 0.26, 0.46] as const;
const TOOL_Y = resting(TOOL[1]);
const ROW_Z = -0.2;
const ROW_X = [-1.64, -0.82, 0, 0.82, 1.64];

const SCATTERED = [
  { p: [-1.74, TOOL_Y, -0.86], r: [0, 18, 0] },
  { p: [-0.96, TOOL_Y, -0.3], r: [0, -24, 0] },
  { p: [0.08, TOOL_Y, -0.92], r: [0, 9, 0] },
  { p: [0.74, TOOL_Y, -0.22], r: [0, 31, 0] },
  { p: [1.7, TOOL_Y, -0.7], r: [0, -14, 0] },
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

const TOOL_FRONT = ROW_Z + TOOL[2] / 2;
const RAIL_BACK = RAIL_Z - RAIL[2] / 2;
const TAB_LENGTH = RAIL_BACK - TOOL_FRONT - GAP * 2;
const TAB_Z = (TOOL_FRONT + RAIL_BACK) / 2;

const CHIP = [0.18, 0.02, 0.18] as const;

const tools: Part[] = SCATTERED.map((scattered, i) => ({
  size: TOOL,
  face: "stone",
  keys: journey(scattered, [0.26 + i * 0.03, 0.5 + i * 0.03, { p: [ROW_X[i], TOOL_Y, ROW_Z] }]),
}));

const copies: Part[] = COPIES.map((copy, i) => ({
  size: [0.3, SHEET, 0.4],
  face: "ivory",
  keys: journey(copy, [0.04 + i * 0.05, 0.2 + i * 0.05, { p: [PILE[0], piled(i), PILE[1]], lift: 0.22 + i * 0.07 }]),
}));

const rail: Part = {
  size: RAIL,
  face: "lemon",
  keys: journey({ p: [-RAIL[0] / 2, RAIL_Y, RAIL_Z], s: [0, 1, 1] }, [0.52, 0.74, { p: [0, RAIL_Y, RAIL_Z] }]),
};

const tabs: Part[] = ROW_X.map((x, i) => ({
  size: [0.12, RAIL[1], TAB_LENGTH],
  face: "lemon",
  keys: journey({ p: [x, RAIL_Y, RAIL_BACK - GAP], s: [1, 1, 0] }, [0.6 + i * 0.03, 0.72 + i * 0.03, { p: [x, RAIL_Y, TAB_Z] }]),
}));

const chips: Part[] = ROW_X.map((x, i) => ({
  size: CHIP,
  face: "lemon",
  keys: journey({ p: [x, resting(CHIP[1], TOOL[1] + GAP), ROW_Z], s: 0 }, [0.74 + i * 0.04, 0.84 + i * 0.04, { p: [x, resting(CHIP[1], TOOL[1] + GAP), ROW_Z] }]),
}));

export const integration: Part[] = [...tools, ...copies, rail, ...tabs, ...chips];
