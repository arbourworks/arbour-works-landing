import { PerspectiveCamera } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { type Group, MathUtils, Vector3 } from "three";
import { readProgress } from "@/lib/progress";
import { Bench } from "../Bench";
import { type Shot, towardsCamera } from "../camera";
import { markPieceGeometry } from "../geometry";
import { useFrameAspect } from "../host";
import { MATERIAL } from "../materials";
import { useFollow } from "../useFollow";

const SHOT: Shot = { elevation: 56, azimuth: 10, fov: 22, margin: 1 };
const DISTANCE = 12;
const MARK_SIZE = 2;
const THICKNESS = 0.03;
/** The mark is cropped by the frame on purpose. This is how far it overshoots. */
const OVERSHOOT = 1.08;
/** The key stands behind and to the left, so the raised sheet shadows the channel. */
const KEY_FROM = [-6, 7, -5] as const;

/** How far the two sheets start pushed together along the mark's diagonal, and how far scrolling parts them. */
const CLOSED = 0.2;
const PARTED = 0.17;
const LOWER_HEIGHT = 0.02;
const UPPER_HEIGHT = 0.1;
const UPPER_RISE = 0.14;
/** The upper sheet lifts along its curved edge, like a page being turned back. */
const UPPER_TILT = MathUtils.degToRad(4);

const pieces = [markPieceGeometry(0, MARK_SIZE, THICKNESS), markPieceGeometry(1, MARK_SIZE, THICKNESS)];
const lemon = [MATERIAL.lemon, MATERIAL.lemon];

/**
 * Half the side of the square of bench the frame looks at. The mark is scaled
 * to cover it: "enlarge the symbol until the curve becomes the image".
 */
function coveredHalfSide(aspect: number) {
  const tanVertical = Math.tan(MathUtils.degToRad(SHOT.fov) / 2);
  const back = towardsCamera(SHOT);
  const azimuth = MathUtils.degToRad(SHOT.azimuth);
  const right = new Vector3(Math.cos(azimuth), 0, -Math.sin(azimuth));
  const up = new Vector3().crossVectors(back, right);
  const eye = back.clone().multiplyScalar(DISTANCE);

  let reach = 0;
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      const ray = back
        .clone()
        .negate()
        .addScaledVector(right, x * tanVertical * aspect)
        .addScaledVector(up, y * tanVertical);
      const hit = eye.clone().addScaledVector(ray, -eye.y / ray.y);
      reach = Math.max(reach, Math.abs(hit.x), Math.abs(hit.z));
    }
  }
  return reach;
}

/**
 * The mark as two sheets of lemon card, one lying over the edge of the other.
 * Scrolling lifts the upper sheet and opens the channel between them.
 */
export function HeroScene() {
  const aspect = useFrameAspect();
  const scale = useMemo(() => (coveredHalfSide(aspect) * OVERSHOOT) / (MARK_SIZE / 2), [aspect]);
  const eye = useMemo(() => towardsCamera(SHOT).multiplyScalar(DISTANCE), []);

  const upper = useRef<Group>(null);
  const lower = useRef<Group>(null);
  const progress = useFollow(() => readProgress("hero"));

  useFrame(() => {
    const open = progress();
    const slide = CLOSED - PARTED * open;
    upper.current?.position.set(slide, UPPER_HEIGHT + UPPER_RISE * open, slide);
    lower.current?.position.set(-slide, LOWER_HEIGHT, -slide);
  });

  return (
    <>
      <PerspectiveCamera
        makeDefault
        fov={SHOT.fov}
        near={1}
        far={60}
        position={eye}
        rotation={[-MathUtils.degToRad(SHOT.elevation), MathUtils.degToRad(SHOT.azimuth), 0, "YXZ"]}
      />
      <Bench shadow={0.6} keyFrom={KEY_FROM} />
      <group scale={scale}>
        <group ref={upper} rotation={[UPPER_TILT, 0, -UPPER_TILT]}>
          <mesh geometry={pieces[0]} material={lemon} castShadow receiveShadow />
        </group>
        <group ref={lower}>
          <mesh geometry={pieces[1]} material={lemon} castShadow receiveShadow />
        </group>
      </group>
    </>
  );
}
