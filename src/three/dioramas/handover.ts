import type { Part } from "../Diorama";
import { BENCH_SHOT, GAP, journey, model, resting, SHEET } from "./kit";

/**
 * How a job ends: the design files, the code and the handover notes go
 * into one folder, and a lemon band closes it.
 */
const FOLDER = [1.5, 0.04, 1.06] as const;
const folderTop = FOLDER[1] + GAP;

const DESIGN = [1.1, 0.03, 0.78] as const;
const CODE = [0.9, 0.06, 0.6] as const;
const NOTES = [0.62, SHEET, 0.84] as const;

const designTop = folderTop + DESIGN[1] + GAP;
const codeTop = designTop + CODE[1] + GAP;
const notesTop = codeTop + SHEET + GAP;

const BAND = [0.22, 0.01, 0.9] as const;
const bandAt = [0.34, resting(BAND[1], notesTop), 0] as const;

const parts: Part[] = [
  { size: FOLDER, face: "ink", edge: "lemon", keys: journey({ p: [0, resting(FOLDER[1]), 0] }) },
  {
    size: DESIGN,
    face: "stone",
    keys: journey({ p: [-1.42, resting(DESIGN[1]), 0.62], r: [0, 14, 0] }, [0.1, 0.36, { p: [0, resting(DESIGN[1], folderTop), 0], lift: 0.3 }]),
  },
  {
    size: CODE,
    face: "ink",
    keys: journey({ p: [1.36, resting(CODE[1]), 0.76], r: [0, -18, 0] }, [0.3, 0.58, { p: [0, resting(CODE[1], designTop), 0], lift: 0.34 }]),
  },
  {
    size: NOTES,
    face: "ivory",
    keys: journey({ p: [1.3, resting(SHEET), -0.62], r: [0, 26, 0] }, [0.5, 0.8, { p: [0, resting(SHEET, codeTop), 0], r: [0, 90, 0], lift: 0.4 }]),
  },
  { size: BAND, face: "lemon", keys: journey({ p: bandAt, s: [1, 1, 0] }, [0.84, 0.98, { p: bandAt }]) },
];

export const handover = model(parts, BENCH_SHOT);
