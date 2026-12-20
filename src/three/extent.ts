import { Box3, Euler, MathUtils, Matrix4, Vector3 } from "three";
import type { Part } from "./Diorama";
import { isShown, poseAt } from "./pose";

/** Moments sampled across a model's story. Close enough together to catch a part mid-move. */
export const MOMENTS = Array.from({ length: 41 }, (_, index) => index / 40);

export type PartBox = { centre: Vector3; half: Vector3; rotation: Matrix4 };

/** The oriented box a part fills at one moment, or null while it is hidden. */
export function partBoxAt(part: Part, moment: number): PartBox | null {
  const pose = poseAt(part.keys, moment);
  if (!isShown(pose)) return null;

  const [x, y, z] = pose.r.map(MathUtils.degToRad);
  return {
    centre: new Vector3(...pose.p),
    half: new Vector3(...part.size).multiply(new Vector3(...pose.s)).multiplyScalar(0.5),
    rotation: new Matrix4().makeRotationFromEuler(new Euler(x, y, z)),
  };
}

const SIGNS = [-1, 1];

export const cornersOf = ({ centre, half, rotation }: PartBox) =>
  SIGNS.flatMap((x) =>
    SIGNS.flatMap((y) =>
      SIGNS.map((z) => new Vector3(x * half.x, y * half.y, z * half.z).applyMatrix4(rotation).add(centre)),
    ),
  );

/**
 * The smallest box that holds every part at every moment of the story.
 * Cameras are fitted to it, so a model can never leave its frame.
 */
export function envelopeOf(parts: readonly Part[]) {
  const envelope = new Box3();
  for (const moment of MOMENTS) {
    for (const part of parts) {
      const box = partBoxAt(part, moment);
      if (box) cornersOf(box).forEach((corner) => envelope.expandByPoint(corner));
    }
  }
  return envelope;
}
