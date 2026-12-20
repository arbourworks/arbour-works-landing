import type { Part } from "../Diorama";
import { GAP, journey, piled, pileTop, resting, SHEET } from "./kit";

/**
 * Manual labour automation, shown as purchase orders.
 * Today: orders pile up in an inbox until someone keys each line by hand.
 * With us: an order is read, its lines are matched to the catalogue, the
 * ones that check out are drafted into the ERP, and the odd one is held
 * up in lemon for a person.
 */
const BACKLOG = [
  { at: [-1.82, 0.02], yaw: -12 },
  { at: [-1.74, -0.06], yaw: 9 },
  { at: [-1.8, 0.08], yaw: 24 },
  { at: [-1.76, -0.02], yaw: -5 },
] as const;
const ENVELOPE = [0.56, SHEET, 0.4] as const;

const backlog: Part[] = BACKLOG.map(({ at, yaw }, i) => ({
  size: ENVELOPE,
  face: "ivory",
  keys: journey({ p: [at[0], piled(i), at[1]], r: [0, yaw, 0] }),
}));

const ORDER = [0.62, SHEET, 0.84] as const;
const ORDER_X = -0.72;
/** The order comes off the top of the backlog, the size of its envelope, and opens out. */
const order: Part = {
  size: ORDER,
  face: "ivory",
  keys: journey(
    { p: [-1.78, piled(BACKLOG.length), 0.03], r: [0, 16, 0], s: [ENVELOPE[0] / ORDER[0], 1, ENVELOPE[2] / ORDER[2]] },
    [0.04, 0.2, { p: [ORDER_X, resting(SHEET), 0], lift: 0.3 }],
  ),
};

const LINE = [0.46, 0.008, 0.1] as const;
const LINE_Z = [-0.27, -0.09, 0.09, 0.27];
const ON_ORDER = resting(LINE[1], pileTop(1));

const TRAY = [0.7, 0.05, 0.96] as const;
const TRAY_X = 0.42;
const ON_TRAY = resting(LINE[1], TRAY[1] + GAP);

const ERP = [0.78, 0.34, 1] as const;
const ERP_X = 1.74;
const DRAFT = [0.58, SHEET, 0.8] as const;
const DRAFT_Y = resting(SHEET, ERP[1] + GAP);
const ON_DRAFT = resting(LINE[1], ERP[1] + GAP + pileTop(1));

const FLAGGED = LINE_Z.length - 1;
const HELD_UP = 0.16;

const lines: Part[] = LINE_Z.map((z, i) => {
  const read = [0.2 + i * 0.03, 0.28 + i * 0.03] as const;
  const matched = [0.36 + i * 0.04, 0.5 + i * 0.04] as const;
  const onward =
    i === FLAGGED
      ? ([0.84, 0.94, { p: [TRAY_X, ON_TRAY + HELD_UP, z] }] as const)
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

const tray: Part = { size: TRAY, face: "stone", keys: journey({ p: [TRAY_X, resting(TRAY[1]), 0] }) };
const erp: Part = { size: ERP, face: "stone", keys: journey({ p: [ERP_X, resting(ERP[1]), 0] }) };

const draft: Part = {
  size: DRAFT,
  face: "ivory",
  keys: journey({ p: [ERP_X, DRAFT_Y, 0], s: 0 }, [0.56, 0.66, { p: [ERP_X, DRAFT_Y, 0] }]),
};

const FLAG = [0.58, 0.01, 0.17] as const;
const FLAG_Y = resting(FLAG[1], TRAY[1] + GAP);
const flag: Part = {
  size: FLAG,
  face: "lemon",
  keys: journey({ p: [TRAY_X, FLAG_Y, LINE_Z[FLAGGED]], s: [0, 1, 1] }, [0.86, 0.96, { p: [TRAY_X, FLAG_Y, LINE_Z[FLAGGED]] }]),
};

export const orders: Part[] = [...backlog, order, ...lines, tray, erp, draft, flag];
