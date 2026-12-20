import { MathUtils, Matrix3, PerspectiveCamera, Vector3 } from "three";
import { OBB } from "three/examples/jsm/math/OBB.js";
import { describe, expect, it } from "vitest";
import { fitDistance, towardsCamera } from "../camera";
import { cornersOf, MOMENTS, partBoxAt } from "../extent";
import { BENCH_ENVELOPE, cards, handover, letter, type Model, SERVICE_MODELS } from "./index";

/** Each model as it is framed on the page. The six service models share the bench's frame. */
const FRAMED: Record<string, Model> = {
  ...Object.fromEntries(
    Object.entries(SERVICE_MODELS).map(([id, model]) => [id, { ...model, envelope: BENCH_ENVELOPE }]),
  ),
  handover,
  cards,
  letter,
};

/** Parts may rest this close without counting as touching. */
const SKIN = 0.0005;
/** A portrait phone plate through to an ultra-wide desktop plate. */
const ASPECTS = [0.6, 0.8, 1, 1.4, 1.9, 2.6];

/** Every visible part's box at one moment, tagged with the part's position in the model. */
const boxesAt = (parts: Model["parts"], moment: number) =>
  parts.flatMap((part, index) => {
    const box = partBoxAt(part, moment);
    return box ? [{ index, box }] : [];
  });

describe.each(Object.entries(FRAMED))("%s model", (_name, { parts, envelope, shot }) => {
  it("never lets two parts pass through each other", () => {
    for (const moment of MOMENTS) {
      const solids = boxesAt(parts, moment).map(({ index, box }) => ({
        index,
        solid: new OBB(box.centre, box.half.clone().subScalar(SKIN), new Matrix3().setFromMatrix4(box.rotation)),
      }));
      for (const [a, first] of solids.entries()) {
        for (const second of solids.slice(a + 1)) {
          const clash = first.solid.intersectsOBB(second.solid);
          expect(clash, `parts ${first.index} and ${second.index} overlap at moment ${moment}`).toBe(false);
        }
      }
    }
  });

  it("never sinks into the bench", () => {
    for (const moment of MOMENTS) {
      for (const { index, box } of boxesAt(parts, moment)) {
        const lowest = Math.min(...cornersOf(box).map((corner) => corner.y));
        expect(lowest, `part ${index} dips below the bench at moment ${moment}`).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it.each(ASPECTS)("fits wholly in frame at aspect %s", (aspect) => {
    const camera = new PerspectiveCamera(shot.fov, aspect, 0.5, 120);
    camera.position.copy(
      towardsCamera(shot).multiplyScalar(fitDistance(envelope, shot, aspect)).add(envelope.getCenter(new Vector3())),
    );
    camera.rotation.set(-MathUtils.degToRad(shot.elevation), MathUtils.degToRad(shot.azimuth), 0, "YXZ");
    camera.updateMatrixWorld();

    for (const moment of MOMENTS) {
      for (const { index, box } of boxesAt(parts, moment)) {
        for (const corner of cornersOf(box)) {
          const seen = corner.project(camera);
          const inFrame = Math.abs(seen.x) <= 1 && Math.abs(seen.y) <= 1 && Math.abs(seen.z) < 1;
          expect(inFrame, `part ${index} leaves the frame at moment ${moment}`).toBe(true);
        }
      }
    }
  });
});
