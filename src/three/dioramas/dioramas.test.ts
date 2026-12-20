import { Matrix3, PerspectiveCamera } from "three";
import { OBB } from "three/examples/jsm/math/OBB.js";
import { describe, expect, it } from "vitest";
import { cameraRotation, FAR, fittedPosition, NEAR } from "../camera";
import { STEPS } from "@/lib/enquiry";
import { momentOf } from "@/lib/enquiryStage";
import { cornersOf, type Model, partBoxAt, poseAt } from "../model";
import { cards, enquiry, letter, process, SERVICE_MODELS } from "./index";
import { GAP } from "./kit";

const MODELS: Record<string, Model> = { ...SERVICE_MODELS, process, cards, letter, enquiry };

/** A thousand moments across each story, so a part cannot slip through another between samples. */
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
    for (const moment of MOMENTS) {
      const solids = boxesAt(parts, moment).map(({ index, box }) => ({
        index,
        solid: new OBB(box.centre, box.half.clone().addScalar(CLEARANCE), new Matrix3().setFromMatrix4(box.rotation)),
      }));
      for (const [a, first] of solids.entries()) {
        for (const second of solids.slice(a + 1)) {
          const clash = first.solid.intersectsOBB(second.solid);
          expect(clash, `parts ${first.index} and ${second.index} meet at moment ${moment}`).toBe(false);
        }
      }
    }
  });

  it("keeps every part clear of the bench", () => {
    for (const moment of MOMENTS) {
      for (const { index, box } of boxesAt(parts, moment)) {
        const lowest = Math.min(...cornersOf(box).map((corner) => corner.y));
        expect(lowest, `part ${index} is too low at moment ${moment}`).toBeGreaterThanOrEqual(GAP - ROUNDING);
      }
    }
  });

  it.each(ASPECTS)("fits wholly in frame at aspect %s", (aspect) => {
    const camera = new PerspectiveCamera(shot.fov, aspect, NEAR, FAR);
    camera.position.copy(fittedPosition(model, aspect));
    camera.rotation.copy(cameraRotation(shot));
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
