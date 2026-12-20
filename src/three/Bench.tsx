import { BENCH_MATERIAL } from "./materials";

const SHADOW_MAP = 1024;
/** How far a shadow is pushed off the surface that casts it. Small, so the shadow of thin card starts at the card. */
const SHADOW_BIAS = -0.0001;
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
const KEY_CONE = 0.3;
const RIM = 0.5;
const RIM_FROM = [6, 4, -6] as const;

type Light = {
  /** Where the key light stands. */
  keyFrom?: readonly [number, number, number];
};

/** The light every scene is shot in: one key, a soft fill and a faint rim. */
export function Lighting({ keyFrom = KEY_FROM }: Light) {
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
        shadow-bias={SHADOW_BIAS}
        shadow-normalBias={0.02}
        shadow-radius={5}
      />
      <directionalLight position={RIM_FROM} intensity={RIM} />
    </>
  );
}

/** What a scene is drawn on. `plate` is a dark photographic plate. `page` is the section of the page behind it. */
export type Surface = "plate" | "page";

/**
 * The studio most scenes are shot in: the light, and a bench under it.
 * On a plate the bench is lit ink that fills the frame. On the page it shows only shadows.
 */
export function Bench({ surface }: { surface: Surface }) {
  return (
    <>
      <Lighting />
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={surface === "plate" ? BENCH_MATERIAL : undefined}>
        <planeGeometry args={[120, 120]} />
        {surface === "page" && <shadowMaterial opacity={PAGE_SHADOW} />}
      </mesh>
    </>
  );
}
