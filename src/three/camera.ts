import { type Box3, Euler, MathUtils, Vector3 } from "three";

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
const FRAME_MARGIN = 1.06;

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
 * Distance from the envelope's centre at which the whole envelope sits inside
 * the frame, at any aspect ratio. A view's scissor cuts whatever leaves the
 * frame, so each model declares the box its whole story stays inside and the
 * camera is fitted to that box.
 */
export function fitDistance(envelope: Box3, shot: Shot, aspect: number) {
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

/** Where a camera sits so that the whole of a model, shot its own way, is inside a frame of this aspect. */
export function fittedPosition({ envelope, shot }: { envelope: Box3; shot: Shot }, aspect: number) {
  return cameraPosition(shot, envelope.getCenter(new Vector3()), fitDistance(envelope, shot, aspect));
}
