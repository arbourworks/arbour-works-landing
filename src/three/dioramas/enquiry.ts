import { model, type Part } from "../model";
import { appear, journey, resting, SHEET, topOf } from "./kit";

/**
 * The enquiry, written as the visitor answers: a line appears on the letter
 * for each step. Once it is sent the letter slides into its envelope and the
 * envelope is stamped with the mark.
 */
const BACK = [1.5, 0.02, 0.96] as const;
const FLAP = [1.5, 0.02, 0.5] as const;
const LETTER = [1.24, SHEET, 0.86] as const;
const ENVELOPE_Z = -0.5;
const WRITING_Z = 0.46;
const SEALED = [0.86, 0.95] as const;

const letterY = resting(SHEET, topOf(BACK[1]));
const onLetter = resting(0.008, topOf(SHEET, topOf(BACK[1])));
const flapTop = topOf(FLAP[1], topOf(0.008, topOf(SHEET, topOf(BACK[1]))));

/** Something on the letter: it appears as its step is answered, then goes into the envelope with the letter. */
const written = (size: readonly [number, number, number], at: readonly [number, number], from: number): Part => ({
  size,
  face: "stone",
  keys: appear({ p: [at[0], onLetter, WRITING_Z + at[1]] }, from, from + 0.12, [
    ...SEALED,
    { p: [at[0], onLetter, ENVELOPE_Z + at[1]] },
  ]),
});

const parts: Part[] = [
  { size: BACK, face: "ink", edge: "lemon", keys: journey({ p: [0, resting(BACK[1]), ENVELOPE_Z] }) },
  {
    size: LETTER,
    face: "ivory",
    keys: journey({ p: [0, letterY, WRITING_Z] }, [...SEALED, { p: [0, letterY, ENVELOPE_Z] }]),
  },
  written([0.7, 0.008, 0.07], [-0.2, -0.28], 0.06),
  written([0.98, 0.008, 0.07], [-0.06, -0.12], 0.3),
  written([0.84, 0.008, 0.07], [-0.13, 0.0], 0.36),
  written([0.22, 0.008, 0.1], [-0.44, 0.16], 0.54),
  written([0.22, 0.008, 0.1], [-0.16, 0.16], 0.6),
  written([0.46, 0.008, 0.07], [0.3, 0.3], 0.76),
  {
    size: FLAP,
    face: "ink",
    edge: "lemon",
    keys: journey({ p: [0, flapTop - FLAP[1] / 2, ENVELOPE_Z - (BACK[2] - FLAP[2]) / 2] }),
  },
  {
    size: [0.24, 0.006, 0.24],
    face: "lemon",
    outline: "mark",
    keys: appear({ p: [0, resting(0.006, flapTop), ENVELOPE_Z - (BACK[2] - FLAP[2]) / 2] }, 0.95, 1),
  },
];

export const enquiry = model(parts, { elevation: 46, azimuth: 16, fov: 18 });
