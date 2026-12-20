import type { Part } from "../Diorama";
import type { MaterialName } from "../materials";
import { GAP, journey, leaningBoard, resting, SHEET } from "./kit";

/**
 * Brand identity and digital transformation.
 * Today: the letterhead, envelope, cards, phone screen and sign each carry
 * a different mark in a different place, and nothing lines up.
 * With us: one layout, and the same lemon detail in the same corner of all five.
 */
const TOP_EDGE = -0.43;
const INSET = 0.07;
const DETAIL = [0.13, 0.008, 0.13] as const;

const SIGN = [1.1, 0.06, 0.62] as const;
const SIGN_TILT = 80;
const signLean = (SIGN_TILT * Math.PI) / 180;
const signBoard = leaningBoard(
  [1.55, (SIGN[2] / 2) * Math.sin(signLean) + 0.04, -0.35 - (SIGN[2] / 2) * Math.cos(signLean)],
  SIGN_TILT,
  SIGN[1],
);

type Item = {
  size: readonly [number, number, number];
  face: MaterialName;
  /** Where it lies today: x, z and yaw. */
  today: readonly [number, number, number];
  /** Where it lies once laid out: x and z. */
  laidOut: readonly [number, number];
  /** Today's mark: its size, and its offset and extra yaw on the item. */
  oldMark: { size: readonly [number, number]; offset: readonly [number, number]; yaw: number };
};

const FLAT_ITEMS: Item[] = [
  {
    size: [0.62, SHEET, 0.86],
    face: "ivory",
    today: [-1.72, 0.22, -17],
    laidOut: [-1.72, 0],
    oldMark: { size: [0.26, 0.12], offset: [0.08, -0.26], yaw: 0 },
  },
  {
    size: [0.7, 0.016, 0.44],
    face: "ivory",
    today: [-0.74, -0.62, 11],
    laidOut: [-0.9, TOP_EDGE + 0.22],
    oldMark: { size: [0.16, 0.16], offset: [-0.2, 0.06], yaw: 20 },
  },
  {
    size: [0.5, 0.03, 0.3],
    face: "ink",
    today: [-0.62, 0.74, -26],
    laidOut: [-1, 0.28],
    oldMark: { size: [0.34, 0.06], offset: [0, 0.07], yaw: 0 },
  },
  {
    size: [0.42, 0.04, 0.8],
    face: "ink",
    today: [0.36, 0.3, 19],
    laidOut: [-0.16, TOP_EDGE + 0.4],
    oldMark: { size: [0.3, 0.3], offset: [0, -0.1], yaw: 45 },
  },
];

const flat: Part[] = FLAT_ITEMS.flatMap(({ size, face, today, laidOut, oldMark }, i) => {
  const y = resting(size[1]);
  const surface = size[1] + GAP;
  const yaw = (today[2] * Math.PI) / 180;
  // The old mark rides on the item, so its offset turns with the item's yaw.
  const markX = today[0] + oldMark.offset[0] * Math.cos(yaw) + oldMark.offset[1] * Math.sin(yaw);
  const markZ = today[1] - oldMark.offset[0] * Math.sin(yaw) + oldMark.offset[1] * Math.cos(yaw);
  const markY = resting(DETAIL[1], surface);
  const detailX = laidOut[0] - size[0] / 2 + INSET + DETAIL[0] / 2;
  const detailZ = laidOut[1] - size[2] / 2 + INSET + DETAIL[2] / 2;

  return [
    {
      size,
      face,
      keys: journey({ p: [today[0], y, today[1]], r: [0, today[2], 0] }, [0.3 + i * 0.04, 0.56 + i * 0.04, { p: [laidOut[0], y, laidOut[1]] }]),
    },
    {
      size: [oldMark.size[0], DETAIL[1], oldMark.size[1]],
      face: "stone",
      keys: journey({ p: [markX, markY, markZ], r: [0, today[2] + oldMark.yaw, 0] }, [0.08 + i * 0.04, 0.24 + i * 0.04, { p: [markX, markY, markZ], r: [0, today[2] + oldMark.yaw, 0], s: 0 }]),
    },
    {
      size: DETAIL,
      face: "lemon",
      keys: journey({ p: [detailX, markY, detailZ], s: 0 }, [0.7 + i * 0.05, 0.8 + i * 0.05, { p: [detailX, markY, detailZ] }]),
    },
  ] satisfies Part[];
});

const signDetail = signBoard.face(-SIGN[0] / 2 + INSET + DETAIL[0] / 2, SIGN[2] / 2 - INSET - DETAIL[2] / 2, DETAIL[1]);

const sign: Part[] = [
  {
    size: SIGN,
    face: "ink",
    keys: journey({ p: [1.5, resting(SIGN[1]), 0.5], r: [0, 23, 0] }, [0.44, 0.7, { p: signBoard.centre, r: signBoard.rotation, lift: 0.24 }]),
  },
  {
    size: [0.5, DETAIL[1], 0.2],
    face: "stone",
    keys: journey({ p: [1.5, resting(DETAIL[1], SIGN[1] + GAP), 0.5], r: [0, 23, 0] }, [0.24, 0.4, { p: [1.5, resting(DETAIL[1], SIGN[1] + GAP), 0.5], r: [0, 23, 0], s: 0 }]),
  },
  {
    size: DETAIL,
    face: "lemon",
    keys: journey({ p: signDetail, r: signBoard.rotation, s: 0 }, [0.9, 0.98, { p: signDetail, r: signBoard.rotation }]),
  },
];

export const brand: Part[] = [...flat, ...sign];
