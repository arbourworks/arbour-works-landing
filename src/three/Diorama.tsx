import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { MathUtils, type Mesh } from "three";
import { cardGeometry, markGeometry } from "./geometry";
import { MATERIAL } from "./materials";
import { isShown, type Part, type Pose, poseAt } from "./model";

type Props = {
  parts: readonly Part[];
  /** Current moment of the story, 0 (today) to 1 (with us). */
  moment: () => number;
};

const geometryOf = ({ size, edge, face, outline }: Part) =>
  outline === "mark" ? markGeometry(size[0], size[1]) : cardGeometry(...size, edge !== undefined && edge !== face);

/** Reused for every part of every model, so drawing a frame allocates nothing. */
const pose: Pose = { p: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1] };

/** Draws a model from its parts and moves every part to the current moment. */
export function Diorama({ parts, moment }: Props) {
  const meshes = useRef<(Mesh | null)[]>([]);

  useFrame(() => {
    const m = moment();
    parts.forEach((part, index) => {
      const mesh = meshes.current[index];
      if (!mesh) return;
      poseAt(part.keys, m, pose);
      mesh.visible = isShown(pose);
      mesh.position.set(...pose.p);
      mesh.rotation.set(MathUtils.degToRad(pose.r[0]), MathUtils.degToRad(pose.r[1]), MathUtils.degToRad(pose.r[2]));
      mesh.scale.set(...pose.s);
    });
  });

  return parts.map((part, index) => (
    <mesh
      key={index}
      ref={(mesh) => {
        meshes.current[index] = mesh;
      }}
      geometry={geometryOf(part)}
      material={[MATERIAL[part.face], MATERIAL[part.edge ?? part.face]]}
      castShadow
      receiveShadow
    />
  ));
}
