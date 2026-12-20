import type { Part } from "../Diorama";
import { GAP, journey, model, resting, SHEET } from "./kit";

/** The enquiry: a sheet of paper slides out of an ink envelope, ready to be written on. */
const BACK = [1.5, 0.02, 0.96] as const;
const FLAP = [1.5, 0.02, 0.5] as const;
const LETTER = [1.3, SHEET, 0.86] as const;

const backTop = BACK[1] + GAP;
const letterY = resting(SHEET, backTop);
const flapY = resting(FLAP[1], backTop + SHEET + GAP);
const BACK_Z = -0.3;

const parts: Part[] = [
  { size: BACK, face: "ink", edge: "lemon", keys: journey({ p: [0, resting(BACK[1]), BACK_Z] }) },
  { size: LETTER, face: "ivory", keys: journey({ p: [0, letterY, BACK_Z] }, [0.2, 0.75, { p: [0, letterY, 0.42] }]) },
  { size: FLAP, face: "ink", edge: "lemon", keys: journey({ p: [0, flapY, BACK_Z - (BACK[2] - FLAP[2]) / 2] }) },
];

export const letter = model(parts, { elevation: 44, azimuth: 18, fov: 18, margin: 1.1 });
