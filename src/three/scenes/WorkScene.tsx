import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { type Group, type PerspectiveCamera, Vector3 } from "three";
import { SERVICES } from "@/content/services";
import { readProgress } from "@/lib/progress";
import { benchPosition, morphOf } from "@/lib/scroll";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { Bench } from "../Bench";
import { framesOf, standsFor } from "../camera";
import { Diorama } from "../Diorama";
import { BENCH_SHOT, SERVICE_MODELS } from "../dioramas";
import { useFrameAspect } from "../host";
import { ShotCamera } from "../Rig";
import type { Surface } from "../surface";
import { useFollow, useFollowAll } from "../useFollow";

/** Distance between models on the bench. The next one enters as the last one leaves. */
const SPACING = 7;

const blockProgress = () => SERVICES.map((service) => readProgress(service.id));

/** Reused every frame for the camera's stand at the model being left and at the one arriving. */
const leaving = new Vector3();
const arriving = new Vector3();

/**
 * The six service models stand in a row on one bench. Scrolling plays the
 * model beside the service being read, then slides the bench to the next.
 * The camera follows each model through its story, so each one fills the frame.
 */
export function WorkScene({ surface }: { surface: Surface }) {
  const reduced = usePrefersReducedMotion();
  const aspect = useFrameAspect();
  const frames = useMemo(() => SERVICES.map(({ id }) => framesOf(SERVICE_MODELS[id])), []);
  const stands = useMemo(() => frames.map((boxes) => standsFor(boxes, BENCH_SHOT, aspect)), [frames, aspect]);

  const camera = useRef<PerspectiveCamera>(null);
  const bench = useRef<Group>(null);
  const models = useRef<(Group | null)[]>([]);
  const position = useFollow(() => {
    const at = benchPosition(blockProgress());
    return reduced ? Math.round(at) : at;
  });
  /** Where each model is in its story. With reduced motion it is either unplayed or finished. */
  const moments = useFollowAll(() =>
    SERVICES.map(({ id }) => {
      const morph = morphOf(readProgress(id));
      return reduced ? Math.round(morph) : morph;
    }),
  );

  useFrame(() => {
    const at = position();
    const [last, next] = [Math.floor(at), Math.ceil(at)];
    if (camera.current) {
      // Between two models the camera moves in a straight line from its stand at one to its stand at the other.
      stands[last](moments()[last], leaving);
      stands[next](moments()[next], arriving);
      camera.current.position.lerpVectors(leaving, arriving, at % 1);
    }

    if (bench.current) bench.current.position.x = -at * SPACING;
    models.current.forEach((model, index) => {
      if (model) model.visible = Math.abs(index - at) < 1;
    });
  });

  return (
    <>
      <ShotCamera shot={BENCH_SHOT} ref={camera} />
      <Bench surface={surface} />
      <group ref={bench}>
        {SERVICES.map((service, index) => (
          <group
            key={service.id}
            position-x={index * SPACING}
            ref={(model) => {
              models.current[index] = model;
            }}
          >
            <Diorama parts={SERVICE_MODELS[service.id]} moment={() => moments()[index]} />
          </group>
        ))}
      </group>
    </>
  );
}
