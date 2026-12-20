import { momentOf, type Step, STEPS } from "@/lib/enquiry";
import type { Model, Part } from "../model";
import { envelope, INSIDE_ENVELOPE } from "./envelope";
import { appear, journey, resting, SHEET, topOf } from "./kit";

/**
 * The enquiry, written as the visitor answers: each step leaves its line on
 * the letter. Once it is sent the letter slides into its envelope and the
 * envelope is stamped with the mark. A plain question skips two steps, and
 * the letter gains their lines in passing: the lines show the letter filling
 * up, not which answers were given.
 */
const LETTER = [1.24, SHEET, 0.86] as const;
const LINE = 0.008;
const ENVELOPE_Z = -0.5;
const WRITING_Z = 0.46;

const letterY = resting(SHEET, INSIDE_ENVELOPE);
const onLetter = resting(LINE, topOf(SHEET, INSIDE_ENVELOPE));
const { parts: envelopeParts, flapAt, flapTop } = envelope(ENVELOPE_Z, topOf(LINE, topOf(SHEET, INSIDE_ENVELOPE)));

/** The stretch of the story between one step's rest and the next. Everything a step does happens inside it. */
const STRETCH = 1 / STEPS.length;
const during = (step: Step, from: number, to: number) =>
  [momentOf(step) + from * STRETCH, momentOf(step) + to * STRETCH] as const;

/** The last stretch: the contact line is written, the letter goes in, the envelope is stamped. */
const SEALED = during("contact", 0.45, 0.8);
const STAMPED = during("contact", 0.8, 1);

/** A line on the letter. It is written once its step is answered, then goes into the envelope with the letter. */
const written = (step: Step, size: readonly [number, number, number], at: readonly [number, number]): Part => ({
  size,
  face: "stone",
  keys: appear({ p: [at[0], onLetter, WRITING_Z + at[1]] }, ...during(step, 0.1, 0.4), [
    ...SEALED,
    { p: [at[0], onLetter, ENVELOPE_Z + at[1]] },
  ]),
});

const parts: Part[] = [
  ...envelopeParts,
  {
    size: LETTER,
    face: "ivory",
    keys: journey({ p: [0, letterY, WRITING_Z] }, [...SEALED, { p: [0, letterY, ENVELOPE_Z] }]),
  },
  written("need", [0.7, LINE, 0.07], [-0.2, -0.28]),
  written("timing", [0.22, LINE, 0.1], [-0.44, -0.12]),
  written("role", [0.22, LINE, 0.1], [-0.16, -0.12]),
  written("job", [0.98, LINE, 0.07], [-0.06, 0.04]),
  written("job", [0.84, LINE, 0.07], [-0.13, 0.16]),
  written("contact", [0.46, LINE, 0.07], [0.3, 0.3]),
  {
    size: [0.24, 0.006, 0.24],
    face: "lemon",
    outline: "mark",
    keys: appear({ p: [flapAt[0], resting(0.006, flapTop), flapAt[1]] }, ...STAMPED),
  },
];

export const enquiry: Model = { parts, shot: { elevation: 46, azimuth: 16, fov: 18 } };
