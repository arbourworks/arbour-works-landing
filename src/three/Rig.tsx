import { PerspectiveCamera } from "@react-three/drei";
import { type ComponentProps, useMemo } from "react";
import { type Box3, Vector3 } from "three";
import { cameraPosition, cameraRotation, FAR, fitDistance, NEAR, type Shot } from "./camera";
import { useFrameAspect } from "./host";

type ShotCameraProps = { shot: Shot } & Pick<ComponentProps<typeof PerspectiveCamera>, "position" | "ref">;

/** A scene's camera, turned to its shot. Its owner says where it stands. */
export function ShotCamera({ shot, ...placement }: ShotCameraProps) {
  const rotation = useMemo(() => cameraRotation(shot), [shot]);
  return <PerspectiveCamera makeDefault fov={shot.fov} near={NEAR} far={FAR} rotation={rotation} {...placement} />;
}

/** A camera fitted so `envelope` is always inside the frame. */
export function Rig({ envelope, shot }: { envelope: Box3; shot: Shot }) {
  const aspect = useFrameAspect();
  const position = useMemo(
    () => cameraPosition(shot, envelope.getCenter(new Vector3()), fitDistance(envelope, shot, aspect)),
    [envelope, shot, aspect],
  );

  return <ShotCamera shot={shot} position={position} />;
}
