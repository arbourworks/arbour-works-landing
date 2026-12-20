import type { Part } from "../model";
import { appear, GAP, journey, piled, resting, SHEET, topOf } from "./kit";

/**
 * AI and business process automation, shown as quoting.
 * Today: quote requests of every shape pile up beside the price list.
 * With us: each request is drafted from the price list into the same quote,
 * with its price marked in lemon, waits at the approval bar, and goes out
 * once the bar lifts.
 */
const REQUESTS = [
  { size: [0.62, SHEET, 0.44], at: [-1.56, 0.36], yaw: -22 },
  { size: [0.42, SHEET, 0.56], at: [-1.5, 0.26], yaw: 14 },
  { size: [0.54, SHEET, 0.38], at: [-1.6, 0.3], yaw: 31 },
  { size: [0.46, SHEET, 0.6], at: [-1.53, 0.37], yaw: -9 },
] as const;
const last = REQUESTS.length - 1;

/** Every drafted quote is this size and carries two printed rows and a price. */
const QUOTE = [0.5, 0.64] as const;
const ROW = [0.36, 0.008, 0.07] as const;
const PRICE = [0.2, 0.008, 0.07] as const;
const PRINT = [
  { size: ROW, face: "stone", offset: [-0.02, -0.17] },
  { size: ROW, face: "stone", offset: [-0.02, -0.02] },
  { size: PRICE, face: "lemon", offset: [0.1, 0.17] },
] as const;
/** Height one quote takes up in a stack, print included. */
const QUOTE_PITCH = topOf(ROW[1], topOf(SHEET));

const DRAFT = [-0.2, 0.3] as const;
const SENT = [1.6, 0.3] as const;
const HOP = 0.24;
/** Drafts and sent quotes each lie on an ink desk pad. */
const PAD = [0.66, 0.016, 0.8] as const;
const padTop = topOf(PAD[1]);

/** The top request leaves first, so it lands at the bottom of the drafts. */
const draftedAt = (i: number) => 0.26 + (last - i) * 0.07;
/** The top draft leaves first, so the sent stack ends in the order the requests arrived. */
const sentAt = (i: number) => 0.8 + i * 0.045;
const allSent = sentAt(last);

const quotes: Part[] = REQUESTS.flatMap(({ size, at, yaw }, i) => {
  const drafted = padTop + (last - i) * QUOTE_PITCH;
  const sent = padTop + i * QUOTE_PITCH;
  const toDraft = [draftedAt(i) - 0.18, draftedAt(i)] as const;
  const toSent = [sentAt(i) - 0.14, sentAt(i)] as const;

  const sheet: Part = {
    size,
    face: "ivory",
    keys: journey(
      { p: [at[0], piled(i), at[1]], r: [0, yaw, 0] },
      [...toDraft, { p: [DRAFT[0], resting(SHEET, drafted), DRAFT[1]], s: [QUOTE[0] / size[0], 1, QUOTE[1] / size[2]], lift: HOP }],
      [...toSent, { p: [SENT[0], resting(SHEET, sent), SENT[1]], s: [QUOTE[0] / size[0], 1, QUOTE[1] / size[2]], lift: HOP }],
    ),
  };
  const print: Part[] = PRINT.map(({ size: printSize, face, offset }, line) => {
    const on = (stack: readonly [number, number], surface: number) =>
      [stack[0] + offset[0], resting(printSize[1], topOf(SHEET, surface)), stack[1] + offset[1]] as const;
    const printedAt = draftedAt(i) + line * 0.015;
    return {
      size: printSize,
      face,
      keys: appear({ p: on(DRAFT, drafted) }, printedAt, printedAt + 0.05, [...toSent, { p: on(SENT, sent), lift: HOP }]),
    };
  });
  return [sheet, ...print];
});

/** The price list the business already has, with a lemon lead to where quotes are drafted. */
const PRICE_LIST = [0.86, 0.1, 0.6] as const;
const PRICE_LIST_Z = -0.7;
const priceList: Part[] = [
  { size: PRICE_LIST, face: "stone", keys: journey({ p: [DRAFT[0], resting(PRICE_LIST[1]), PRICE_LIST_Z] }) },
  ...[-0.17, 0, 0.17].map(
    (z): Part => ({
      size: [0.66, 0.008, 0.09],
      face: "ivory",
      keys: journey({ p: [DRAFT[0], resting(0.008, topOf(PRICE_LIST[1])), PRICE_LIST_Z + z] }),
    }),
  ),
];

const LEAD_FROM = PRICE_LIST_Z + PRICE_LIST[2] / 2 + GAP;
const LEAD_TO = DRAFT[1] - PAD[2] / 2 - GAP;
const LEAD = [0.12, 0.02, LEAD_TO - LEAD_FROM] as const;
const lead: Part = {
  size: LEAD,
  face: "lemon",
  keys: journey({ p: [DRAFT[0], resting(LEAD[1]), LEAD_FROM], s: [1, 1, 0] }, [
    0.1,
    0.22,
    { p: [DRAFT[0], resting(LEAD[1]), (LEAD_FROM + LEAD_TO) / 2] },
  ]),
};

const pads: Part[] = [DRAFT, SENT].map((at) => ({
  size: PAD,
  face: "ink",
  keys: journey({ p: [at[0], resting(PAD[1]), at[1]] }),
}));

/** The approval bar slides between its posts: down is shut, up is open. */
const GATE_X = 0.72;
const POST = [0.08, 0.56, 0.08] as const;
const POST_Z = 0.62;
const BAR = [0.08, 0.08, POST_Z * 2 - POST[2] - GAP * 2] as const;
const BAR_SHUT_Y = 0.2;
const BAR_OPEN_Y = POST[1] - BAR[1] / 2;

const gate: Part[] = [
  ...[-POST_Z, POST_Z].map(
    (z): Part => ({ size: POST, face: "stone", keys: journey({ p: [GATE_X, resting(POST[1]), DRAFT[1] + z] }) }),
  ),
  {
    size: BAR,
    face: "stone",
    keys: journey({ p: [GATE_X, BAR_SHUT_Y, DRAFT[1]] }, [0.56, 0.64, { p: [GATE_X, BAR_OPEN_Y, DRAFT[1]] }]),
  },
];

const TICK = [0.22, 0.02, 0.22] as const;
const tick: Part = {
  size: TICK,
  face: "lemon",
  keys: appear({ p: [SENT[0], resting(TICK[1], padTop + REQUESTS.length * QUOTE_PITCH), SENT[1] - 0.05] }, allSent, 1),
};

export const quoting: Part[] = [...quotes, ...pads, ...priceList, lead, ...gate, tick];
