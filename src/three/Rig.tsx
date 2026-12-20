import { PerspectiveCamera } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type ComponentProps, useMemo, useRef } from "react";
import type { PerspectiveCamera as Camera } from "three";
import { cameraRotation, FAR, framesOf, NEAR, type Shot, standsFor } from "./camera";
import { useFrameAspect } from "./host";
import type { Model } from "./model";

type ShotCameraProps = { shot: Shot } & Pick<ComponentProps<typeof PerspectiveCamera>, "position" | "ref">;

/** A scene's camera, turned to its shot. Its owner says where it stands. */
export function ShotCamera({ shot, ...placement }: ShotCameraProps) {
  const rotation = useMemo(() => cameraRotation(shot), [shot]);
  return <PerspectiveCamera makeDefault fov={shot.fov} near={NEAR} far={FAR} rotation={rotation} {...placement} />;
}

/** A camera that follows a model through its story, so the model fills the frame at every moment. */
export function Rig({ model, moment }: { model: Model; moment: () => number }) {
  const aspect = useFrameAspect();
  const frames = useMemo(() => framesOf(model.parts), [model]);
  const standAt = useMemo(() => standsFor(frames, model.shot, aspect), [frames, model.shot, aspect]);
  const camera = useRef<Camera>(null);

  useFrame(() => {
    if (camera.current) standAt(moment(), camera.current.position);
  });

  return <ShotCamera shot={model.shot} ref={camera} />;
}
