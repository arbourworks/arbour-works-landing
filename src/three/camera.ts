import { Box3, Euler, MathUtils, Matrix4, Vector3 } from "three";
import { type Part, type PartBox, partBoxAt } from "./model";

/** How a scene is photographed. Angles are in degrees. */
export type Shot = {
  /** Height of the camera above the bench, as an angle. */
  elevation: number;
  /** Swing of the camera around the subject. */
  azimuth: number;
  /** Vertical field of view. Narrow, so models read like product shots. */
  fov: number;
};

export const NEAR = 0.5;
export const FAR = 120;

/** Breathing room around an envelope when a camera is fitted to it. 1 is none. */
export const FRAME_MARGIN = 1.16;

/** The camera's own axes for a shot. `back` points from the subject to the camera. */
export function cameraBasis(shot: Shot) {
  const elevation = MathUtils.degToRad(shot.elevation);
  const azimuth = MathUtils.degToRad(shot.azimuth);
  const back = new Vector3(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.cos(azimuth) * Math.cos(elevation),
  );
  const right = new Vector3(Math.cos(azimuth), 0, -Math.sin(azimuth));
  return { back, right, up: new Vector3().crossVectors(back, right) };
}

/** How a camera is turned for a shot. */
export const cameraRotation = (shot: Shot) =>
  new Euler(-MathUtils.degToRad(shot.elevation), MathUtils.degToRad(shot.azimuth), 0, "YXZ");

/** Where a camera sits to look at `target` from `distance` away. */
export const cameraPosition = (shot: Shot, target: Vector3, distance: number) =>
  cameraBasis(shot).back.multiplyScalar(distance).add(target);

/**
 * Distance from a box's centre at which the whole box sits inside the frame,
 * at any aspect ratio. A view's scissor cuts whatever leaves the frame, so
 * the camera is fitted to the box around the model.
 */
function fitDistance(envelope: Box3, shot: Shot, aspect: number) {
  const tanVertical = Math.tan(MathUtils.degToRad(shot.fov) / 2);
  const tanHorizontal = tanVertical * aspect;
  const { back, right, up } = cameraBasis(shot);

  const centre = envelope.getCenter(new Vector3());
  const offset = new Vector3();
  let distance = 0;
  for (const x of [envelope.min.x, envelope.max.x]) {
    for (const y of [envelope.min.y, envelope.max.y]) {
      for (const z of [envelope.min.z, envelope.max.z]) {
        offset.set(x, y, z).sub(centre);
        const needed = Math.max(
          (Math.abs(offset.dot(right)) * FRAME_MARGIN) / tanHorizontal,
          (Math.abs(offset.dot(up)) * FRAME_MARGIN) / tanVertical,
        );
        // A corner nearer the camera needs the camera further back.
        distance = Math.max(distance, needed + offset.dot(back));
      }
    }
  }
  return distance;
}

/** Where a camera sits so that the whole of a box, shot this way, is inside a frame of this aspect. */
const fittedPosition = (box: Box3, shot: Shot, aspect: number) =>
  cameraPosition(shot, box.getCenter(new Vector3()), fitDistance(box, shot, aspect));

/** The camera moves in a straight line across each of this many stretches of a story. */
const STRETCHES = 20;
/** Each frame holds this much of the story either side of its own moment, so the camera leads the parts. */
const REACH = 0.15;
/** Moments at which the parts are measured. Parts ease between keys, so this is ample. */
const MEASURED = Array.from({ length: 201 }, (_, index) => index / 200);

/** Reused for every part at every moment measured, so measuring allocates nothing per part. */
const solid: PartBox = { centre: new Vector3(), half: new Vector3(), rotation: new Matrix4() };
const reach = new Vector3();
const corner = new Vector3();

/**
 * Grows `box` to hold a part's box. Along each axis a turned box reaches its
 * half sizes, each times how much of it the turn swings onto that axis, either
 * side of its centre. That is exactly as far as its furthest corner.
 */
function hold(box: Box3, { centre, half, rotation }: PartBox) {
  const e = rotation.elements;
  reach.set(
    Math.abs(e[0]) * half.x + Math.abs(e[4]) * half.y + Math.abs(e[8]) * half.z,
    Math.abs(e[1]) * half.x + Math.abs(e[5]) * half.y + Math.abs(e[9]) * half.z,
    Math.abs(e[2]) * half.x + Math.abs(e[6]) * half.y + Math.abs(e[10]) * half.z,
  );
  box.expandByPoint(corner.copy(centre).sub(reach)).expandByPoint(corner.copy(centre).add(reach));
}

/**
 * The box around a model's parts at the start of every stretch of its story.
 * Each box reaches further than one stretch either side, so whatever is on
 * show between two boxes is inside both of them.
 */
function measure(parts: readonly Part[]) {
  const boxes = MEASURED.map((moment) => {
    const box = new Box3();
    for (const part of parts) {
      if (partBoxAt(part, moment, solid)) hold(box, solid);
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

/** The frames of every model measured so far. A model's parts never change, so they are measured once a visit. */
const measured = new WeakMap<readonly Part[], readonly Box3[]>();

function framesOf(parts: readonly Part[]) {
  const known = measured.get(parts);
  if (known) return known;

  const frames = measure(parts);
  measured.set(parts, frames);
  return frames;
}

/**
 * Where a camera stands at each moment of a model's story, written into
 * `into`. It is fitted to each of the model's frames and moves in a straight
 * line from one to the next. A point seen from two places is seen from
 * everywhere between them, so nothing leaves the frame on the way.
 */
export function standsFor(parts: readonly Part[], shot: Shot, aspect: number) {
  const stands = framesOf(parts).map((frame) => fittedPosition(frame, shot, aspect));

  return (moment: number, into: Vector3) => {
    const at = MathUtils.clamp(moment, 0, 1) * (stands.length - 1);
    return into.lerpVectors(stands[Math.floor(at)], stands[Math.ceil(at)], at % 1);
  };
}
