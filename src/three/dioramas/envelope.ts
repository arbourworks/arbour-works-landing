import type { Part } from "../model";
import { GAP, journey, resting, topOf } from "./kit";

const BACK = [1.5, 0.02, 0.96] as const;
const FLAP = [1.5, 0.02, 0.5] as const;
/** How deep the lemon strip along a front edge is. */
const TRIM = 0.012;

/**
 * A panel of the envelope with a lemon strip along its front edge. The strip
 * is its own part and the panel's cut edge stays ink: a lemon edge down the
 * side would be under a pixel wide from here and draw as a broken line.
 */
const panel = (size: readonly [number, number, number], y: number, z: number): Part[] => [
  { size, face: "ink", keys: journey({ p: [0, y, z] }) },
  { size: [size[0], size[1], TRIM], face: "lemon", keys: journey({ p: [0, y, z + size[2] / 2 + GAP + TRIM / 2] }) },
];

/**
 * An ink envelope lying on the bench with its opening towards the viewer:
 * its back, and a flap over the far half held `clear` above the bench so
 * whatever lies on the back can slide under it.
 */
export function envelope(z: number, clear: number) {
  const flapAt = [0, z - (BACK[2] - FLAP[2]) / 2] as const;
  const parts = [...panel(BACK, resting(BACK[1]), z), ...panel(FLAP, resting(FLAP[1], clear), flapAt[1])];
  return { parts, flapAt, flapTop: topOf(FLAP[1], clear) };
}

/** The top of the envelope's back, where its contents rest. */
export const INSIDE_ENVELOPE = topOf(BACK[1]);
