import type { Part } from "../model";
import { appear, journey, piled, resting, SHEET, topOf } from "./kit";

/**
 * Manual labour automation, shown as purchase orders.
 * Today: three people each have a pile of orders to key in by hand.
 * With us: an order is read, its lines are matched to the catalogue, the
 * ones that check out are drafted into the ERP, and the odd one is set
 * aside under a lemon flag for a person.
 */
const ENVELOPE = [0.56, SHEET, 0.4] as const;
const PILES = [
  { at: [-1.72, -0.82], yaws: [-12, 9, 24] },
  { at: [-1.8, -0.02], yaws: [16, -5, 11] },
  { at: [-1.7, 0.8], yaws: [-20, 6, -8] },
] as const;
const TAKEN_FROM = PILES[1];

const backlog: Part[] = PILES.flatMap(({ at, yaws }) =>
  yaws.map(
    (yaw, i): Part => ({
      size: ENVELOPE,
      face: "ivory",
      keys: journey({ p: [at[0] + i * 0.03, piled(i), at[1] - i * 0.02], r: [0, yaw, 0] }),
    }),
  ),
);

const ORDER = [0.62, SHEET, 0.84] as const;
const ORDER_X = -0.72;
/** The order comes off the top of the middle pile, the size of its envelope, and opens out. */
const order: Part = {
  size: ORDER,
  face: "ivory",
  keys: journey(
    {
      p: [TAKEN_FROM.at[0], piled(TAKEN_FROM.yaws.length), TAKEN_FROM.at[1]],
      r: [0, -14, 0],
      s: [ENVELOPE[0] / ORDER[0], 1, ENVELOPE[2] / ORDER[2]],
    },
    [0.04, 0.2, { p: [ORDER_X, resting(SHEET), 0], lift: 0.3 }],
  ),
};

const LINE = [0.46, 0.008, 0.1] as const;
const LINE_Z = [-0.27, -0.09, 0.09, 0.27];
const ON_ORDER = resting(LINE[1], topOf(SHEET));

const TRAY = [0.7, 0.05, 0.96] as const;
const TRAY_X = 0.42;
const ON_TRAY = resting(LINE[1], topOf(TRAY[1]));

const ERP = [0.78, 0.34, 1] as const;
const ERP_X = 1.74;
const DRAFT = [0.58, SHEET, 0.8] as const;
const DRAFT_Y = resting(SHEET, topOf(ERP[1]));
const ON_DRAFT = resting(LINE[1], topOf(SHEET, topOf(ERP[1])));

/** The last line does not add up. It goes to a slip at the front for a person, not to the ERP. */
const ODD = LINE_Z.length - 1;
const SLIP = [0.74, SHEET, 0.3] as const;
const SLIP_AT = [TRAY_X, 0.98] as const;
const ON_SLIP = resting(LINE[1], topOf(SHEET));

const lines: Part[] = LINE_Z.map((z, i) => {
  const read = [0.2 + i * 0.03, 0.28 + i * 0.03] as const;
  const matched = [0.36 + i * 0.04, 0.5 + i * 0.04] as const;
  const onward =
    i === ODD
      ? ([0.84, 0.94, { p: [SLIP_AT[0] - 0.1, ON_SLIP, SLIP_AT[1]], lift: 0.2 }] as const)
      : ([0.66 + i * 0.04, 0.8 + i * 0.04, { p: [ERP_X, ON_DRAFT, z], lift: 0.18 }] as const);
  return {
    size: LINE,
    face: "stone",
    keys: journey(
      { p: [ORDER_X - LINE[0] / 2, ON_ORDER, z], s: [0, 1, 1] },
      [...read, { p: [ORDER_X, ON_ORDER, z] }],
      [...matched, { p: [TRAY_X, ON_TRAY, z], lift: 0.16 }],
      onward,
    ),
  };
});

/** The catalogue is a tray with a slot for each line. */
const SLOT_EDGE = [0.62, 0.01, 0.02] as const;
const tray: Part[] = [
  { size: TRAY, face: "stone", keys: journey({ p: [TRAY_X, resting(TRAY[1]), 0] }) },
  ...[-0.18, 0, 0.18].map(
    (z): Part => ({
      size: SLOT_EDGE,
      face: "ink",
      keys: journey({ p: [TRAY_X, resting(SLOT_EDGE[1], topOf(TRAY[1])), z] }),
    }),
  ),
];
const erp: Part = { size: ERP, face: "stone", keys: journey({ p: [ERP_X, resting(ERP[1]), 0] }) };
const draft: Part = { size: DRAFT, face: "ivory", keys: appear({ p: [ERP_X, DRAFT_Y, 0] }, 0.56, 0.66) };

const slip: Part = { size: SLIP, face: "ivory", keys: appear({ p: [SLIP_AT[0], resting(SHEET), SLIP_AT[1]] }, 0.76, 0.84) };
const FLAG = [0.14, 0.02, 0.14] as const;
const flag: Part = {
  size: FLAG,
  face: "lemon",
  keys: appear({ p: [SLIP_AT[0] + 0.26, resting(FLAG[1], topOf(SHEET)), SLIP_AT[1]] }, 0.94, 1),
};

export const orders: Part[] = [...backlog, order, ...lines, ...tray, erp, draft, slip, flag];
