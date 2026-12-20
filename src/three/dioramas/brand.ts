import type { MaterialName } from "../materials";
import type { Part } from "../model";
import { appear, journey, leaningBoard, resting, riding, SHEET, topOf } from "./kit";

/**
 * Brand identity and digital transformation.
 * Today: the letterhead, envelope, card, phone screen and sign were made at
 * different times. They differ in size and tone, each carries its own mark
 * in its own place, and nothing lines up.
 * With us: every piece is gathered, then replaced by one family on one
 * grid, with the same lemon detail in the same corner.
 */
type Triple = readonly [number, number, number];

type Piece = {
  /** Where the piece ends up, old and new alike: x and z. */
  cell: readonly [number, number];
  old: {
    size: Triple;
    face: MaterialName;
    /** Where it lies today: x, z and yaw. */
    today: Triple;
    /** Its mark: width and depth, where it sits on the piece, and its tone. */
    mark: { size: readonly [number, number]; at: readonly [number, number]; face: MaterialName };
  };
  fresh: { size: Triple; face: MaterialName; edge?: MaterialName };
};

const TOP_EDGE = -0.7;

const FLAT: Piece[] = [
  {
    cell: [-1.42, TOP_EDGE + 0.63],
    old: { size: [0.8, SHEET, 1.1], face: "ivory", today: [-1.3, 0.14, -12], mark: { size: [0.3, 0.1], at: [0.12, -0.36], face: "stone" } },
    fresh: { size: [0.92, SHEET, 1.26], face: "ivory" },
  },
  {
    cell: [-0.36, TOP_EDGE + 0.3],
    old: { size: [0.9, 0.016, 0.5], face: "stone", today: [-0.3, -0.72, 9], mark: { size: [0.2, 0.2], at: [-0.25, 0.05], face: "ivory" } },
    fresh: { size: [1.02, 0.016, 0.6], face: "ivory" },
  },
  {
    cell: [-0.52, 0.35],
    old: { size: [0.6, 0.03, 0.36], face: "ivory", today: [-0.28, 0.62, -20], mark: { size: [0.4, 0.07], at: [0, 0.09], face: "stone" } },
    fresh: { size: [0.7, 0.03, 0.42], face: "ink", edge: "lemon" },
  },
  {
    cell: [0.56, TOP_EDGE + 0.56],
    old: { size: [0.5, 0.05, 1], face: "stone", today: [0.56, 0.2, 14], mark: { size: [0.34, 0.34], at: [0, -0.12], face: "ivory" } },
    fresh: { size: [0.56, 0.05, 1.12], face: "ink", edge: "lemon" },
  },
];

const DETAIL = [0.14, 0.008, 0.14] as const;
const INSET = 0.08;
/** A new piece appears this far above the old one, then settles as the old one goes. */
const HOVER = 0.16;

const gatherAt = (i: number) => 0.06 + i * 0.03;
const swapAt = (i: number) => 0.42 + i * 0.09;

/** The old piece and its mark slide into line, then shrink away. */
function retire(i: number, { cell, old }: Piece): Part[] {
  const y = resting(old.size[1]);
  const piece = journey(
    { p: [old.today[0], y, old.today[1]], r: [0, old.today[2], 0] },
    [gatherAt(i), gatherAt(i) + 0.24, { p: [cell[0], y, cell[1]] }],
    [swapAt(i), swapAt(i) + 0.07, { p: [cell[0], y, cell[1]], s: 0 }],
  );
  return [
    { size: old.size, face: old.face, keys: piece },
    {
      size: [old.mark.size[0], DETAIL[1], old.mark.size[1]],
      face: old.mark.face,
      keys: riding(piece, old.mark.at, old.size[1] / 2 + resting(DETAIL[1])),
    },
  ];
}

const flat: Part[] = FLAT.flatMap((piece, i) => {
  const { cell, fresh } = piece;
  const y = resting(fresh.size[1]);
  const settled = { p: [cell[0], y, cell[1]] } as const;
  const detail = [
    cell[0] - fresh.size[0] / 2 + INSET + DETAIL[0] / 2,
    resting(DETAIL[1], topOf(fresh.size[1])),
    cell[1] - fresh.size[2] / 2 + INSET + DETAIL[2] / 2,
  ] as const;

  return [
    ...retire(i, piece),
    {
      ...fresh,
      keys: appear({ p: [cell[0], y + HOVER, cell[1]] }, swapAt(i), swapAt(i) + 0.07, [swapAt(i) + 0.07, swapAt(i) + 0.13, settled]),
    },
    { size: DETAIL, face: "lemon", keys: appear({ p: detail }, swapAt(i) + 0.13, swapAt(i) + 0.19) },
  ];
});

/** The sign is the one piece that stands. Its old version lies flat with the rest. */
const SIGN = FLAT.length;
const SIGN_X = 1.52;
const NEW_SIGN = [1.16, 0.06, 0.8] as const;
const board = leaningBoard(NEW_SIGN, 80, [SIGN_X, -0.2]);
const hovering = [board.centre[0], board.centre[1] + HOVER, board.centre[2]] as const;

const sign: Part[] = [
  ...retire(SIGN, {
    cell: [SIGN_X, 0.16],
    old: { size: [1, 0.06, 0.66], face: "stone", today: [1.5, 0.2, -10], mark: { size: [0.5, 0.2], at: [0, 0], face: "ivory" } },
    fresh: { size: NEW_SIGN, face: "ink", edge: "lemon" },
  }),
  {
    size: NEW_SIGN,
    face: "ink",
    edge: "lemon",
    keys: appear({ p: hovering, r: board.rotation }, swapAt(SIGN), swapAt(SIGN) + 0.07, [
      swapAt(SIGN) + 0.07,
      swapAt(SIGN) + 0.13,
      { p: board.centre, r: board.rotation },
    ]),
  },
  {
    size: DETAIL,
    face: "lemon",
    keys: appear(
      {
        p: board.face(-NEW_SIGN[0] / 2 + INSET + DETAIL[0] / 2, NEW_SIGN[2] / 2 - INSET - DETAIL[2] / 2, DETAIL[1]),
        r: board.rotation,
      },
      swapAt(SIGN) + 0.13,
      swapAt(SIGN) + 0.19,
    ),
  },
];

export const brand: Part[] = [...flat, ...sign];
