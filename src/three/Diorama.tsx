import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Mesh } from "three";
import { cardGeometry } from "./geometry";
import { MATERIAL, type MaterialName } from "./materials";
import { applyPose, type Key, poseAt } from "./pose";

/** One piece of card in a model, and where it is through the model's story. */
export type Part = {
  /** Width (x), thickness (y) and depth (z) when lying flat. */
  size: readonly [number, number, number];
  face: MaterialName;
  /** Colour of the cut edge. Defaults to the face colour. */
  edge?: MaterialName;
  /** Poses in order of `at`. A single key is a part that never moves. */
  keys: readonly Key[];
};

type Props = {
  parts: readonly Part[];
  /** Current moment of the story, 0 (today) to 1 (with us). */
  moment: () => number;
};

/** Draws a model from its parts and moves every part to the current moment. */
export function Diorama({ parts, moment }: Props) {
  const meshes = useRef<(Mesh | null)[]>([]);

  useFrame(() => {
    const m = moment();
    parts.forEach((part, index) => {
      const mesh = meshes.current[index];
      if (mesh) applyPose(mesh, poseAt(part.keys, m));
    });
  });

  return parts.map((part, index) => (
    <mesh
      key={index}
      ref={(mesh) => {
        meshes.current[index] = mesh;
      }}
      geometry={cardGeometry(...part.size)}
      material={[MATERIAL[part.face], MATERIAL[part.edge ?? part.face]]}
      castShadow
      receiveShadow
    />
  ));
}
