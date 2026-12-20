import type { Model, Part } from "../model";
import { envelope, INSIDE_ENVELOPE } from "./envelope";
import { journey, resting, SHEET, topOf } from "./kit";

/** The invitation: a sheet of paper slides out of an ink envelope, ready to be written on. */
const LETTER = [1.3, SHEET, 0.86] as const;
const ENVELOPE_Z = -0.3;
const letterY = resting(SHEET, INSIDE_ENVELOPE);

const sheet: Part = {
  size: LETTER,
  face: "ivory",
  keys: journey({ p: [0, letterY, ENVELOPE_Z] }, [0.2, 0.75, { p: [0, letterY, 0.42] }]),
};

export const letter: Model = {
  parts: [...envelope(ENVELOPE_Z, topOf(SHEET, INSIDE_ENVELOPE)).parts, sheet],
  shot: { elevation: 44, azimuth: 18, fov: 18 },
};
