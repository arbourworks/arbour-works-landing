import { PerspectiveCamera } from "@react-three/drei";
import { useMemo } from "react";
import { type Box3, MathUtils, Vector3 } from "three";
import { fitDistance, type Shot, towardsCamera } from "./camera";
import { useFrameAspect } from "./host";

const NEAR = 0.5;
const FAR = 120;

/** The camera for a scene, fitted so `envelope` is always inside the frame. */
export function Rig({ envelope, shot }: { envelope: Box3; shot: Shot }) {
  const aspect = useFrameAspect();
  const position = useMemo(
    () =>
      towardsCamera(shot)
        .multiplyScalar(fitDistance(envelope, shot, aspect))
        .add(envelope.getCenter(new Vector3())),
    [envelope, shot, aspect],
  );

  return (
    <PerspectiveCamera
      makeDefault
      fov={shot.fov}
      near={NEAR}
      far={FAR}
      position={position}
      rotation={[-MathUtils.degToRad(shot.elevation), MathUtils.degToRad(shot.azimuth), 0, "YXZ"]}
    />
  );
}
