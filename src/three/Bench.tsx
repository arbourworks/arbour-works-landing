/** How far the shadow map reaches from the centre of a scene. */
const SHADOW_REACH = 7;
const SHADOW_MAP = 2048;

/**
 * Light is balanced so a face lying flat under the key light shows its exact
 * brand colour: fill plus key adds up to one. Sides and shadows fall below it.
 */
const FILL = 1;
const KEY = 3;
const KEY_FROM = [-7, 8, 4] as const;

type Props = {
  /** Strength of the shadow on the bench. Ink needs more than ivory. */
  shadow: number;
  /** Where the key light stands. From the left by default, so paper keeps its texture. */
  keyFrom?: readonly [number, number, number];
};

/**
 * The studio every scene is shot in: one key light, soft fill from above, and
 * a bench that shows only the shadows falling on it. The page supplies the
 * colour of the bench, ink or ivory.
 */
export function Bench({ shadow, keyFrom = KEY_FROM }: Props) {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#4a4843", FILL]} />
      <directionalLight
        position={keyFrom}
        intensity={KEY}
        castShadow
        shadow-mapSize={[SHADOW_MAP, SHADOW_MAP]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
      >
        <orthographicCamera
          attach="shadow-camera"
          args={[-SHADOW_REACH, SHADOW_REACH, SHADOW_REACH, -SHADOW_REACH, 1, 40]}
        />
      </directionalLight>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <shadowMaterial opacity={shadow} />
      </mesh>
    </>
  );
}
