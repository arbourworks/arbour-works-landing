import type { Part } from "../Diorama";
import { GAP, journey, leaningBoard, resting, SHEET } from "./kit";

/**
 * Custom business software, shown as a customer portal.
 * Today: the product sheet, the price list and the order form are loose paper.
 * With us: they become one screen, wired to the system behind it.
 */
const SCREEN = [2, 0.05, 1.12] as const;
const TILT = 78;
const BASE_Z = -0.35;
const lean = (TILT * Math.PI) / 180;
const board = leaningBoard(
  [0.3, (SCREEN[2] / 2) * Math.sin(lean) + 0.035, BASE_Z - (SCREEN[2] / 2) * Math.cos(lean)],
  TILT,
  SCREEN[1],
);

const screen: Part = {
  size: SCREEN,
  face: "ink",
  edge: "lemon",
  keys: journey({ p: [0.3, resting(SCREEN[1]), -0.7] }, [0.06, 0.4, { p: board.centre, r: board.rotation, lift: 0.14 }]),
};

/** Each pane starts as loose paper on the bench and ends fixed to the screen. */
const PANES = [
  { size: [0.8, SHEET, 0.56], face: "ivory", from: [-1.45, 0.6], yaw: -14, on: [-0.5, 0.14] },
  { size: [0.7, SHEET, 0.15], face: "ivory", from: [-0.55, 0.98], yaw: 8, on: [0.5, 0.34] },
  { size: [0.7, SHEET, 0.15], face: "ivory", from: [0.5, 0.7], yaw: -6, on: [0.5, 0.1] },
  { size: [1.7, SHEET, 0.13], face: "stone", from: [0.9, 1.12], yaw: 3, on: [0, -0.4] },
  { size: [0.34, 0.02, 0.15], face: "lemon", from: [1.7, 0.6], yaw: 20, on: [0.68, -0.15] },
] as const;

const panes: Part[] = PANES.map(({ size, face, from, yaw, on }, i) => ({
  size,
  face,
  keys: journey({ p: [from[0], resting(size[1]), from[1]], r: [0, yaw, 0] }, [
    0.34 + i * 0.08,
    0.58 + i * 0.08,
    { p: board.face(on[0], on[1], size[1]), r: board.rotation, lift: 0.1 },
  ]),
}));

const SYSTEM = [0.6, 0.3, 0.46] as const;
const SYSTEM_X = -1.78;
const SYSTEM_Z = -0.5;
const system: Part = {
  size: SYSTEM,
  face: "stone",
  keys: journey({ p: [SYSTEM_X, resting(SYSTEM[1]), SYSTEM_Z] }),
};

const LINK_FROM = SYSTEM_X + SYSTEM[0] / 2 + GAP;
const LINK_TO = board.centre[0] - SCREEN[0] / 2 - GAP;
const LINK = [LINK_TO - LINK_FROM, 0.03, 0.12] as const;
const link: Part = {
  size: LINK,
  face: "lemon",
  keys: journey({ p: [LINK_FROM, resting(LINK[1]), SYSTEM_Z], s: [0, 1, 1] }, [
    0.78,
    0.96,
    { p: [(LINK_FROM + LINK_TO) / 2, resting(LINK[1]), SYSTEM_Z] },
  ]),
};

export const portal: Part[] = [screen, ...panes, system, link];
