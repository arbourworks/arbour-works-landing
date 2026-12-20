import { describe, expect, it } from "vitest";
import { type Key, type Part, partBoxAt } from "../model";
import { GAP, journey, riding } from "./kit";

const CARRIER = [1.2, 0.1, 0.8] as const;
const RIDER = [0.3, 0.02, 0.2] as const;
/** Far enough from the centre that the rider sits near the carrier's corner. */
const OFFSET = [0.4, -0.25] as const;
const ROUNDING = 1e-6;
const MOMENTS = Array.from({ length: 101 }, (_, index) => index / 100);

/** A carrier that travels with a fixed yaw while its scale changes. */
const carriers: Record<string, Key[]> = {
  "growing evenly": journey(
    { p: [-1, 0.3, 0.2], r: [0, 25, 0], s: 0.1 },
    [0.2, 0.8, { p: [0.5, 0.6, -0.4], r: [0, 25, 0], s: 1 }],
  ),
  "changing shape": journey(
    { p: [0.4, 0.2, -0.6], r: [0, -40, 0], s: [0.5, 2, 1.4] },
    [0.1, 0.9, { p: [-0.3, 0.5, 0.3], r: [0, -40, 0], s: [1.3, 0.6, 0.4] }],
  ),
};

describe.each(Object.entries(carriers))("a rider on a carrier %s", (_name, keys) => {
  const carrier: Part = { size: CARRIER, face: "stone", keys };
  const rider: Part = { size: RIDER, face: "ink", keys: riding(keys, OFFSET, CARRIER[1], RIDER[1]) };

  it("stays on the carrier's top, GAP above it", () => {
    for (const moment of MOMENTS) {
      const base = partBoxAt(carrier, moment);
      const top = partBoxAt(rider, moment);
      if (!base || !top) throw new Error(`The carrier or its rider is hidden at ${moment}`);

      /** The rider's centre in the carrier's own frame. */
      const local = top.centre.clone().sub(base.centre).applyMatrix4(base.rotation.clone().invert());
      expect(Math.abs(local.x) + top.half.x).toBeLessThanOrEqual(base.half.x + ROUNDING);
      expect(Math.abs(local.z) + top.half.z).toBeLessThanOrEqual(base.half.z + ROUNDING);
      expect(Math.abs(local.y - top.half.y - (base.half.y + GAP))).toBeLessThanOrEqual(ROUNDING);
    }
  });
});
