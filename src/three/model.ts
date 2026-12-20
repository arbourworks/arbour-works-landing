import { Box3, Euler, MathUtils, Matrix4, Vector3 } from "three";
import type { Shot } from "./camera";
import type { MaterialName } from "./materials";

/**
 * The data format of the 3D models. A model is a list of card parts, and each
 * part lists where it is at moments of the model's story, from 0 (the job
 * today) to 1 (the job once built). Everything here is pure, so the same
 * functions draw the models and test them.
 */

type Triple = readonly [number, number, number];

/** Where a part is at one moment of its model's story. */
export type Key = {
  /** Moment in the story, 0 to 1. */
  at: number;
  /** Centre of the part. */
  p: Triple;
  /** Rotation in degrees, applied in x, y, z order. */
  r?: Triple;
  /** Scale. A part at zero scale is hidden. */
  s?: number | Triple;
  /** Extra height at the middle of the move that arrives at this key. */
  lift?: number;
};

/** One piece of card, and where it is through the story. */
export type Part = {
  /** Width (x), thickness (y) and depth (z) when lying flat. */
  size: Triple;
  face: MaterialName;
  /** Colour of the cut edge. Defaults to the face colour. */
  edge?: MaterialName;
  /** Cut to the Arbour Works mark, filling the part's width and depth, instead of to a rectangle. */
  outline?: "mark";
  /** Poses in order of `at`. A single key is a part that never moves. */
  keys: readonly Key[];
};

type Vector = [number, number, number];
export type Pose = { p: Vector; r: Vector; s: Vector };

/**
 * A model, the angle it is shot from, and the box around it at evenly spaced
 * moments of its story. The camera is fitted to those boxes in turn, so the
 * model fills the frame throughout and nothing in it can leave the frame.
 */
export type Model = { parts: readonly Part[]; shot: Shot; frames: readonly Box3[] };

const HIDDEN_BELOW = 0.001;
const AXES = [0, 1, 2] as const;

/** A key's scale along one axis. */
export const scaleOn = (key: Key, axis: number) => (typeof key.s === "object" ? key.s[axis] : (key.s ?? 1));

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * The pose of a part at moment `m`, eased between its two nearest keys.
 * Pass `pose` to have it filled in place, which the renderer does every frame.
 */
export function poseAt(keys: readonly Key[], m: number, pose: Pose = { p: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1] }) {
  let next = 0;
  while (next < keys.length - 1 && keys[next].at <= m) next++;
  const to = keys[next];
  const from = keys[Math.max(next - 1, 0)];

  const span = to.at - from.at;
  const t = span > 0 ? easeInOut(MathUtils.clamp((m - from.at) / span, 0, 1)) : 1;

  for (const axis of AXES) {
    pose.p[axis] = MathUtils.lerp(from.p[axis], to.p[axis], t);
    pose.r[axis] = MathUtils.lerp(from.r?.[axis] ?? 0, to.r?.[axis] ?? 0, t);
    pose.s[axis] = MathUtils.lerp(scaleOn(from, axis), scaleOn(to, axis), t);
  }
  pose.p[1] += (to.lift ?? 0) * Math.sin(Math.PI * t);
  return pose;
}

export const isShown = (pose: Pose) => Math.min(...pose.s) > HIDDEN_BELOW;

export type PartBox = { centre: Vector3; half: Vector3; rotation: Matrix4 };

/** The oriented box a part fills at one moment, or null while it is hidden. */
export function partBoxAt(part: Part, moment: number): PartBox | null {
  const pose = poseAt(part.keys, moment);
  if (!isShown(pose)) return null;

  return {
    centre: new Vector3(...pose.p),
    half: new Vector3(...part.size).multiply(new Vector3(...pose.s)).multiplyScalar(0.5),
    rotation: new Matrix4().makeRotationFromEuler(
      new Euler(MathUtils.degToRad(pose.r[0]), MathUtils.degToRad(pose.r[1]), MathUtils.degToRad(pose.r[2])),
    ),
  };
}

const SIGNS = [-1, 1];

export const cornersOf = ({ centre, half, rotation }: PartBox) =>
  SIGNS.flatMap((x) =>
    SIGNS.flatMap((y) =>
      SIGNS.map((z) => new Vector3(x * half.x, y * half.y, z * half.z).applyMatrix4(rotation).add(centre)),
    ),
  );

/** The camera moves in a straight line across each of this many stretches of a story. */
const STRETCHES = 20;
/** Each frame holds this much of the story either side of its own moment, so the camera leads the parts. */
const REACH = 0.15;
/** Moments at which the parts are measured. Parts ease between keys, so this is ample. */
const MEASURED = Array.from({ length: 201 }, (_, index) => index / 200);

/**
 * The box around the parts at the start of every stretch. Each box reaches
 * further than one stretch either side, so whatever is on show between two
 * boxes is inside both of them.
 */
function framesOf(parts: readonly Part[]) {
  const boxes = MEASURED.map((moment) => {
    const box = new Box3();
    for (const part of parts) {
      const solid = partBoxAt(part, moment);
      if (solid) cornersOf(solid).forEach((corner) => box.expandByPoint(corner));
    }
    return box;
  });

  return Array.from({ length: STRETCHES + 1 }, (_, index) => {
    const frame = new Box3();
    MEASURED.forEach((moment, measured) => {
      if (Math.abs(moment - index / STRETCHES) <= REACH) frame.union(boxes[measured]);
    });
    return frame;
  });
}

export const model = (parts: readonly Part[], shot: Shot): Model => ({ parts, shot, frames: framesOf(parts) });
