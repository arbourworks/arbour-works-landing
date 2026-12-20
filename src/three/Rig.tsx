import { PerspectiveCamera } from "@react-three/drei";
import { type ComponentProps, useMemo } from "react";
import { cameraRotation, FAR, fittedPosition, NEAR, type Shot } from "./camera";
import { useFrameAspect } from "./host";
import type { Model } from "./model";

type ShotCameraProps = { shot: Shot } & Pick<ComponentProps<typeof PerspectiveCamera>, "position" | "ref">;

/** A scene's camera, turned to its shot. Its owner says where it stands. */
export function ShotCamera({ shot, ...placement }: ShotCameraProps) {
  const rotation = useMemo(() => cameraRotation(shot), [shot]);
  return <PerspectiveCamera makeDefault fov={shot.fov} near={NEAR} far={FAR} rotation={rotation} {...placement} />;
}

/** A camera fitted so the whole of a model is always inside the frame. */
export function Rig({ model }: { model: Model }) {
  const aspect = useFrameAspect();
  const position = useMemo(() => fittedPosition(model, aspect), [model, aspect]);

  return <ShotCamera shot={model.shot} position={position} />;
}
