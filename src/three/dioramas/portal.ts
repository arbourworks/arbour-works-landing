import type { Part } from "../model";
import {
  appear,
  drawnOut,
  GAP,
  journey,
  LABEL,
  LABEL_INSET,
  leaningBoard,
  resting,
  SHEET,
  sizedAs,
  topOf,
  yawed,
} from "./kit";

/**
 * Custom business software, shown as a customer portal.
 * Today: the product sheet, the price list and the order form are loose
 * paper, apart from the system that holds the orders.
 * With us: a screen stands up, the three become its panes, and it is wired
 * to the system behind it.
 */
const SCREEN = [2, 0.05, 1.12] as const;
const SCREEN_X = 0.3;
const board = leaningBoard(SCREEN, 78, [SCREEN_X, -0.35]);

/** The screen is the studio's work, so it is not there today. It appears lying down, then stands. */
const screen: Part = {
  size: SCREEN,
  face: "ink",
  edge: "lemon",
  keys: appear({ p: [SCREEN_X, resting(SCREEN[1]), -0.7] }, 0.04, 0.2, [
    0.2,
    0.46,
    { p: board.centre, r: board.rotation, lift: 0.14 },
  ]),
};

/** Each pane starts as a sheet of paper on the bench and ends, reshaped, fixed to the screen. */
const PAPER = [0.6, 0.8] as const;
const PANES = [
  { size: [0.8, SHEET, 0.56], face: "ivory", from: [-1.1, 0.72], yaw: -14, on: [-0.5, 0.14] },
  { size: [0.7, SHEET, 0.26], face: "ivory", from: [-0.2, 0.82], yaw: 8, on: [0.5, 0.29] },
  { size: [1.7, SHEET, 0.13], face: "stone", from: [0.7, 0.74], yaw: -6, on: [0, -0.4] },
] as const;

/** When each sheet leaves the bench for the screen. */
const lifts = (i: number) => 0.42 + i * 0.1;

const panes: Part[] = PANES.map(({ size, face, from, yaw, on }, i) => ({
  size,
  face,
  keys: journey(
    { p: [from[0], resting(size[1]), from[1]], r: [0, yaw, 0], s: sizedAs(size, PAPER) },
    [lifts(i), lifts(i) + 0.24, { p: board.face(on[0], on[1], size[1]), r: board.rotation, lift: 0.22 }],
  ),
}));

/** What is printed on each sheet today: a product and its details, a list of prices, a form to fill in. */
const INK = 0.008;
const PRINTED = [
  [
    { size: [0.4, 0.3], at: [0, -0.17] },
    { size: [0.4, 0.05], at: [0, 0.1] },
    { size: [0.26, 0.05], at: [-0.07, 0.22] },
  ],
  [-0.24, -0.08, 0.08, 0.24].map((z) => ({ size: [0.42, 0.06], at: [0, z] })),
  [
    { size: [0.28, 0.06], at: [-0.07, -0.27] },
    { size: [0.42, 0.16], at: [0, -0.08] },
    { size: [0.42, 0.16], at: [0, 0.17] },
  ],
] as const;

/** The print is wiped just before its sheet lifts, and the blank sheet becomes the pane. */
const print: Part[] = PANES.flatMap(({ face, from, yaw }, i) =>
  PRINTED[i].map(({ size, at }): Part => {
    const [x, z] = yawed([from[0] + at[0], from[1] + at[1]], yaw, from);
    const placed = { p: [x, resting(INK, topOf(SHEET)), z], r: [0, yaw, 0] } as const;
    return {
      size: [size[0], INK, size[1]],
      face: face === "stone" ? "ivory" : "stone",
      keys: journey(placed, [lifts(i) - 0.14, lifts(i) - 0.02, { ...placed, s: [0, 1, 1] }]),
    };
  }),
);

const BUTTON = [0.34, 0.02, 0.15] as const;
const button: Part = {
  size: BUTTON,
  face: "lemon",
  keys: appear({ p: board.face(0.68, -0.08, BUTTON[1]), r: board.rotation }, 0.84, 0.92),
};

const SYSTEM = [0.6, 0.3, 0.46] as const;
const SYSTEM_X = -1.78;
const SYSTEM_Z = -0.5;
const system: Part[] = [
  { size: SYSTEM, face: "stone", keys: journey({ p: [SYSTEM_X, resting(SYSTEM[1]), SYSTEM_Z] }) },
  {
    size: LABEL,
    face: "ivory",
    keys: journey({ p: [SYSTEM_X, resting(LABEL[1], topOf(SYSTEM[1])), SYSTEM_Z + SYSTEM[2] / 2 - LABEL_INSET] }),
  },
];

const LINK_FROM = SYSTEM_X + SYSTEM[0] / 2 + GAP;
const LINK_TO = SCREEN_X - SCREEN[0] / 2 - GAP;
const LINK = [LINK_TO - LINK_FROM, 0.03, 0.12] as const;
const link: Part = {
  size: LINK,
  face: "lemon",
  keys: drawnOut(LINK, { p: [(LINK_FROM + LINK_TO) / 2, resting(LINK[1]), SYSTEM_Z] }, "left", 0.8, 0.98),
};

export const portal: Part[] = [screen, ...panes, ...print, button, ...system, link];
