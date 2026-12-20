import { BENCH_MATERIAL } from "./materials";

const SHADOW_MAP = 1024;
/** Strength of the shadows drawn straight onto the page, where there is no bench to light. */
const PAGE_SHADOW = 0.26;

/**
 * Light is balanced so card lying flat under the key shows close to its exact
 * brand colour, and a face turned to the key shows it fully. The key rakes in
 * low from the left, so paper keeps its tooth and shadows run long. A faint
 * rim from behind picks out the far edges.
 */
const FILL = 1;
const KEY = 3.2;
const KEY_FROM = [-8, 6, 4] as const;
/** Half-angle of the key's cone. Its edge fades out, which is the pool of light on the bench. */
const KEY_CONE = 0.36;
const RIM = 0.5;
const RIM_FROM = [6, 4, -6] as const;

type Props = {
  /** `ink` is a lit ink bench that fills a dark plate. `page` shows only shadows, on whatever the page is. */
  surface: "ink" | "page";
  /** Where the key light stands. */
  keyFrom?: readonly [number, number, number];
};

/** The studio every scene is shot in: one key light, soft fill, and a bench. */
export function Bench({ surface, keyFrom = KEY_FROM }: Props) {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#4a4843", FILL]} />
      <spotLight
        position={keyFrom}
        angle={KEY_CONE}
        penumbra={1}
        decay={0}
        intensity={KEY}
        castShadow
        shadow-mapSize={[SHADOW_MAP, SHADOW_MAP]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={5}
      />
      <directionalLight position={RIM_FROM} intensity={RIM} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={surface === "ink" ? BENCH_MATERIAL : undefined}>
        <planeGeometry args={[120, 120]} />
        {surface === "page" && <shadowMaterial opacity={PAGE_SHADOW} />}
      </mesh>
    </>
  );
}
