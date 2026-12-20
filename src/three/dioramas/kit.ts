import type { Box3 } from "three";
import type { Shot } from "../camera";
import type { Part } from "../Diorama";
import { envelopeOf } from "../extent";
import type { Key } from "../pose";

/** Thickness of a sheet of paper. */
export const SHEET = 0.012;
/**
 * Air between any two parts that rest on each other. Faces never share a
 * plane, so nothing can z-fight.
 */
export const GAP = 0.004;

/**
 * A model, the box its whole story stays inside, and the angle it is shot from.
 * The camera is fitted to the box, so nothing in the model can leave the frame.
 */
export type Model = { parts: readonly Part[]; envelope: Box3; shot: Shot };

export const model = (parts: readonly Part[], shot: Shot): Model => ({ parts, shot, envelope: envelopeOf(parts) });

/** The three-quarter view the bench models are photographed from. */
export const BENCH_SHOT: Shot = { elevation: 36, azimuth: -22, fov: 16, margin: 1.04 };

/** Centre height of a part of `thickness` resting on a surface. */
export const resting = (thickness: number, surface = 0) => surface + GAP + thickness / 2;

/** Centre height of sheet `n` (from 0) in a pile on a surface. */
export const piled = (n: number, surface = 0, thickness = SHEET) =>
  resting(thickness, surface + n * (thickness + GAP));

/** Top of a pile of `count` sheets on a surface. */
export const pileTop = (count: number, surface = 0, thickness = SHEET) =>
  surface + count * (thickness + GAP);

type Placement = Omit<Key, "at">;
type Leg = readonly [start: number, end: number, to: Placement];

/**
 * A part's path through the story: it starts at `from`, and for each leg
 * waits until `start`, then travels to `to`, arriving at `end`.
 * With no legs the part never moves.
 */
export function journey(from: Placement, ...legs: Leg[]): Key[] {
  const keys: Key[] = [{ ...from, at: 0 }];
  let here = from;
  for (const [start, end, to] of legs) {
    keys.push({ ...here, at: start, lift: 0 }, { ...to, at: end });
    here = to;
  }
  return keys;
}

/**
 * Places things on a board that leans back from the viewer, such as a screen.
 * `tilt` is the board's rotation about x in degrees: 0 lies flat, 90 stands up.
 */
export function leaningBoard(centre: readonly [number, number, number], tilt: number, thickness: number) {
  const angle = (tilt * Math.PI) / 180;
  const up = [Math.sin(angle), -Math.cos(angle)] as const;
  const out = [Math.cos(angle), Math.sin(angle)] as const;

  return {
    centre,
    rotation: [tilt, 0, 0] as const,
    /** Centre of a part of `partThickness` fixed to the face, `u` across and `v` up the board. */
    face(u: number, v: number, partThickness: number): [number, number, number] {
      const off = thickness / 2 + GAP + partThickness / 2;
      return [centre[0] + u, centre[1] + v * up[0] + off * out[0], centre[2] + v * up[1] + off * out[1]];
    },
  };
}
