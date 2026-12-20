import { type Box3, MathUtils, Vector3 } from "three";

/** How a scene is photographed. Angles are in degrees. */
export type Shot = {
  /** Height of the camera above the bench, as an angle. */
  elevation: number;
  /** Swing of the camera around the model. */
  azimuth: number;
  /** Vertical field of view. Narrow, so models read like product shots. */
  fov: number;
  /** Breathing room around the envelope. 1 is none. */
  margin: number;
};

/** Unit vector from the subject towards the camera. */
export function towardsCamera(shot: Shot, target = new Vector3()) {
  const elevation = MathUtils.degToRad(shot.elevation);
  const azimuth = MathUtils.degToRad(shot.azimuth);
  return target.set(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.cos(azimuth) * Math.cos(elevation),
  );
}

/**
 * Distance from the envelope's centre at which the whole envelope sits inside
 * the frame, at any aspect ratio. The view's scissor cuts whatever leaves the
 * frame, so each model declares the box its whole story stays inside and the
 * camera is fitted to that box.
 */
export function fitDistance(envelope: Box3, shot: Shot, aspect: number) {
  const tanVertical = Math.tan(MathUtils.degToRad(shot.fov) / 2);
  const tanHorizontal = tanVertical * aspect;

  const back = towardsCamera(shot);
  const azimuth = MathUtils.degToRad(shot.azimuth);
  const right = new Vector3(Math.cos(azimuth), 0, -Math.sin(azimuth));
  const up = new Vector3().crossVectors(back, right);

  const centre = envelope.getCenter(new Vector3());
  const offset = new Vector3();
  let distance = 0;
  for (const x of [envelope.min.x, envelope.max.x]) {
    for (const y of [envelope.min.y, envelope.max.y]) {
      for (const z of [envelope.min.z, envelope.max.z]) {
        offset.set(x, y, z).sub(centre);
        const needed = Math.max(
          (Math.abs(offset.dot(right)) * shot.margin) / tanHorizontal,
          (Math.abs(offset.dot(up)) * shot.margin) / tanVertical,
        );
        // A corner nearer the camera needs the camera further back.
        distance = Math.max(distance, needed + offset.dot(back));
      }
    }
  }
  return distance;
}
