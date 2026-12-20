import type { Part } from "../model";
import { journey, resting, topOf } from "./kit";

const BACK = [1.5, 0.02, 0.96] as const;
const FLAP = [1.5, 0.02, 0.5] as const;

/**
 * An ink envelope lying on the bench with its opening towards the viewer:
 * its back, and a flap over the far half held `clear` above the bench so
 * whatever lies on the back can slide under it.
 */
export function envelope(z: number, clear: number) {
  const flapAt = [0, z - (BACK[2] - FLAP[2]) / 2] as const;
  const parts: Part[] = [
    { size: BACK, face: "ink", edge: "lemon", keys: journey({ p: [0, resting(BACK[1]), z] }) },
    { size: FLAP, face: "ink", edge: "lemon", keys: journey({ p: [flapAt[0], resting(FLAP[1], clear), flapAt[1]] }) },
  ];
  return { parts, flapAt, flapTop: topOf(FLAP[1], clear) };
}

/** The top of the envelope's back, where its contents rest. */
export const INSIDE_ENVELOPE = topOf(BACK[1]);
