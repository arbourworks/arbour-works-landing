import type { Part } from "../Diorama";
import { GAP, journey, piled, pileTop, resting, SHEET } from "./kit";

/**
 * AI and business process automation, shown as quoting.
 * Today: quote requests of every shape sit in one untidy pile.
 * With us: each passes the pricing and margin rules, waits at the approval
 * bar, and leaves as a standard quote once the bar lifts.
 */
const REQUESTS = [
  { size: [0.5, SHEET, 0.36], at: [-1.62, 0.04], yaw: -22 },
  { size: [0.34, SHEET, 0.46], at: [-1.52, -0.06], yaw: 14 },
  { size: [0.44, SHEET, 0.3], at: [-1.66, -0.02], yaw: 31 },
  { size: [0.3, SHEET, 0.4], at: [-1.55, 0.08], yaw: -9 },
  { size: [0.52, SHEET, 0.4], at: [-1.6, -0.08], yaw: 7 },
  { size: [0.38, SHEET, 0.5], at: [-1.57, 0.02], yaw: -28 },
] as const;

const QUOTE = [0.4, 0.5] as const;
const WAITING_X = 0.6;
const DONE_X = 1.86;
const HOP = 0.2;

const GATE_X = [-0.72, 0, 1.22];
const POST = [0.07, 0.5, 0.07] as const;
const POST_Z = 0.64;
/** The two rule gates carry a fixed bar across the top of their posts. */
const LINTEL = [0.07, 0.07, POST_Z * 2 + POST[2]] as const;
const LINTEL_Y = resting(LINTEL[1], POST[1] + GAP);
/** The approval bar slides between its posts: down is shut, up is open. */
const BAR = [0.07, 0.07, POST_Z * 2 - POST[2] - GAP * 2] as const;
const BAR_SHUT_Y = 0.2;
const BAR_OPEN_Y = POST[1] - BAR[1] / 2;

const last = REQUESTS.length - 1;

const requests: Part[] = REQUESTS.map(({ size, at, yaw }, i) => {
  // The top sheet leaves first and lands at the bottom of the next pile.
  const turn = last - i;
  const drafted = [0.08 + turn * 0.05, 0.3 + turn * 0.05] as const;
  const approved = [0.72 + i * 0.03, 0.84 + i * 0.03] as const;
  return {
    size,
    face: "ivory",
    keys: journey(
      { p: [at[0], piled(i), at[1]], r: [0, yaw, 0] },
      [...drafted, { p: [WAITING_X, piled(turn), 0], r: [0, yaw / 6, 0], lift: HOP }],
      [...approved, { p: [DONE_X, piled(i), 0], s: [QUOTE[0] / size[0], 1, QUOTE[1] / size[2]], lift: HOP }],
    ),
  };
});

const gates: Part[] = GATE_X.flatMap((x, gate) => {
  const isApproval = gate === GATE_X.length - 1;
  const posts: Part[] = [-POST_Z, POST_Z].map((z) => ({
    size: POST,
    face: "stone",
    keys: journey({ p: [x, resting(POST[1]), z] }),
  }));
  const bar: Part = isApproval
    ? { size: BAR, face: "lemon", keys: journey({ p: [x, BAR_SHUT_Y, 0] }, [0.6, 0.7, { p: [x, BAR_OPEN_Y, 0] }]) }
    : { size: LINTEL, face: "stone", keys: journey({ p: [x, LINTEL_Y, 0] }) };
  return [...posts, bar];
});

const TICK = [0.2, 0.02, 0.2] as const;
const TICK_Y = resting(TICK[1], pileTop(REQUESTS.length));

const tick: Part = {
  size: TICK,
  face: "lemon",
  keys: journey({ p: [DONE_X, TICK_Y, 0], s: 0 }, [0.95, 1, { p: [DONE_X, TICK_Y, 0] }]),
};

export const quoting: Part[] = [...requests, ...gates, tick];
