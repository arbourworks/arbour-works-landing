import { MathUtils, type Object3D } from "three";

type Triple = readonly [number, number, number];

/** Where a part is at one moment of its model's story. */
export type Key = {
  /** Moment in the model's story, 0 (today) to 1 (with us). */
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

export type Pose = { p: Triple; r: Triple; s: Triple };

const NO_ROTATION: Triple = [0, 0, 0];

const scaleOf = (key: Key): Triple => {
  const s = key.s ?? 1;
  return typeof s === "number" ? [s, s, s] : s;
};

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const mix = (from: Triple, to: Triple, t: number): Triple => [
  MathUtils.lerp(from[0], to[0], t),
  MathUtils.lerp(from[1], to[1], t),
  MathUtils.lerp(from[2], to[2], t),
];

/** The pose of a part at moment `m`, eased between its two nearest keys. */
export function poseAt(keys: readonly Key[], m: number): Pose {
  const next = keys.findIndex((key) => key.at > m);
  const to = keys[next === -1 ? keys.length - 1 : next];
  const from = keys[Math.max((next === -1 ? keys.length : next) - 1, 0)];

  const span = to.at - from.at;
  const t = span > 0 ? easeInOut(MathUtils.clamp((m - from.at) / span, 0, 1)) : 1;
  const [x, y, z] = mix(from.p, to.p, t);

  return {
    p: [x, y + (to.lift ?? 0) * Math.sin(Math.PI * t), z],
    r: mix(from.r ?? NO_ROTATION, to.r ?? NO_ROTATION, t),
    s: mix(scaleOf(from), scaleOf(to), t),
  };
}

const HIDDEN_BELOW = 0.001;

export const isShown = (pose: Pose) => Math.min(...pose.s) > HIDDEN_BELOW;

export function applyPose(object: Object3D, pose: Pose) {
  object.visible = isShown(pose);
  object.position.set(...pose.p);
  object.rotation.set(
    MathUtils.degToRad(pose.r[0]),
    MathUtils.degToRad(pose.r[1]),
    MathUtils.degToRad(pose.r[2]),
  );
  object.scale.set(...pose.s);
}
