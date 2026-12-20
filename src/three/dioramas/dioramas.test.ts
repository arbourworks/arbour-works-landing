import { Matrix3, PerspectiveCamera, type Vector3 } from "three";
import { OBB } from "three/examples/jsm/math/OBB.js";
import { describe, expect, it } from "vitest";
import { cameraRotation, FAR, NEAR, standsFor } from "../camera";
import { momentOf, STEPS } from "@/lib/enquiry";
import { cornersOf, type Model, partBoxAt, poseAt } from "../model";
import { enquiry, MODELS } from "./index";
import { GAP } from "./kit";

/** The checks look for a fault at each of 1,001 evenly spaced moments of a story, not between them. */
const MOMENTS = Array.from({ length: 1001 }, (_, index) => index / 1000);
/** Each box is grown by this much before parts are compared, so two parts closer than nine tenths of GAP count as a clash. */
const CLEARANCE = GAP * 0.45;
/** Slack for rounding when a part is held against the bench's own gap. */
const ROUNDING = 0.00001;
/** A portrait phone plate through to an ultra-wide desktop plate. */
const ASPECTS = [0.6, 0.8, 1, 1.4, 1.9, 2.6];

/** Every visible part's box at one moment, tagged with the part's position in the model. */
const boxesAt = (parts: Model["parts"], moment: number) =>
  parts.flatMap((part, index) => {
    const box = partBoxAt(part, moment);
    return box ? [{ index, box }] : [];
  });

describe.each(Object.entries(MODELS))("%s model", (_name, model) => {
  const { parts, shot } = model;
  it("keeps every two parts apart", () => {
    const failures: string[] = [];
    for (const moment of MOMENTS) {
      const solids = boxesAt(parts, moment).map(({ index, box }) => ({
        index,
        solid: new OBB(box.centre, box.half.clone().addScalar(CLEARANCE), new Matrix3().setFromMatrix4(box.rotation)),
      }));
      for (const [a, first] of solids.entries()) {
        for (const second of solids.slice(a + 1)) {
          if (first.solid.intersectsOBB(second.solid)) {
            failures.push(`parts ${first.index} and ${second.index} meet at ${moment}`);
          }
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it("keeps every part clear of the bench", () => {
    const failures: string[] = [];
    for (const moment of MOMENTS) {
      for (const { index, box } of boxesAt(parts, moment)) {
        const lowest = Math.min(...cornersOf(box).map((corner) => corner.y));
        if (!(lowest >= GAP - ROUNDING)) failures.push(`part ${index} is too low at ${moment}`);
      }
    }
    expect(failures).toEqual([]);
  });

  it.each(ASPECTS)("fits wholly in frame at aspect %s", (aspect) => {
    const camera = new PerspectiveCamera(shot.fov, aspect, NEAR, FAR);
    camera.rotation.copy(cameraRotation(shot));
    const standAt = standsFor(model, aspect);
    const inFrame = (corner: Vector3) => {
      const seen = corner.project(camera);
      return Math.abs(seen.x) <= 1 && Math.abs(seen.y) <= 1 && Math.abs(seen.z) < 1;
    };

    const failures: string[] = [];
    for (const moment of MOMENTS) {
      standAt(moment, camera.position);
      camera.updateMatrixWorld();
      for (const { index, box } of boxesAt(parts, moment)) {
        if (!cornersOf(box).every(inFrame)) failures.push(`part ${index} leaves the frame at ${moment}`);
      }
    }
    expect(failures).toEqual([]);
  });
});

describe("the enquiry letter", () => {
  it("has finished every line whenever it comes to rest", () => {
    for (const rest of [...STEPS.map(momentOf), 1]) {
      for (const [index, part] of enquiry.parts.entries()) {
        const { s } = poseAt(part.keys, rest);
        const grown = s.every((scale) => scale === 0) || s.every((scale) => scale === 1);
        expect(grown, `part ${index} is part-grown at moment ${rest}`).toBe(true);
      }
    }
  });
});
