import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { type Group, MathUtils, type PerspectiveCamera, Vector3 } from "three";
import { type Service, SERVICES } from "@/content/services";
import { readProgress } from "@/lib/progress";
import { benchPosition, morphOf, snapToStep } from "@/lib/scroll";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { Bench } from "../Bench";
import { cameraBasis, fitDistance } from "../camera";
import { Diorama } from "../Diorama";
import { BENCH_SHOT, SERVICE_MODELS } from "../dioramas";
import { useFrameAspect } from "../host";
import { ShotCamera } from "../Rig";
import { useFollow } from "../useFollow";

/** Distance between models on the bench. The next one enters as the last one leaves. */
const SPACING = 7;
const TOWARDS_CAMERA = cameraBasis(BENCH_SHOT).back;

const blockProgress = () => SERVICES.map((service) => readProgress(service.id));

/**
 * The six service models stand in a row on one bench. Scrolling plays the
 * model beside the service being read, then slides the bench to the next.
 * The camera is fitted to each model in turn, so each one fills the frame.
 */
export function WorkScene() {
  const reduced = usePrefersReducedMotion();
  const aspect = useFrameAspect();
  const fits = useMemo(
    () =>
      SERVICES.map(({ id }) => {
        const { envelope } = SERVICE_MODELS[id];
        return { centre: envelope.getCenter(new Vector3()), distance: fitDistance(envelope, BENCH_SHOT, aspect) };
      }),
    [aspect],
  );

  const camera = useRef<PerspectiveCamera>(null);
  const bench = useRef<Group>(null);
  const models = useRef<(Group | null)[]>([]);
  const position = useFollow(() => {
    const at = benchPosition(blockProgress());
    return reduced ? Math.round(at) : at;
  });

  useFrame(() => {
    const at = position();
    const from = fits[Math.floor(at)];
    const to = fits[Math.ceil(at)];
    const between = at % 1;
    camera.current?.position
      .lerpVectors(from.centre, to.centre, between)
      .addScaledVector(TOWARDS_CAMERA, MathUtils.lerp(from.distance, to.distance, between));

    if (bench.current) bench.current.position.x = -at * SPACING;
    models.current.forEach((model, index) => {
      if (model) model.visible = Math.abs(index - at) < 1;
    });
  });

  return (
    <>
      <ShotCamera shot={BENCH_SHOT} ref={camera} />
      <Bench surface="ink" />
      <group ref={bench}>
        {SERVICES.map((service, index) => (
          <group
            key={service.id}
            position-x={index * SPACING}
            ref={(model) => {
              models.current[index] = model;
            }}
          >
            <ServiceModel service={service} snap={reduced} />
          </group>
        ))}
      </group>
    </>
  );
}

function ServiceModel({ service, snap }: { service: Service; snap: boolean }) {
  const moment = useFollow(() => {
    const morph = morphOf(readProgress(service.id));
    return snap ? snapToStep(morph, service.steps.length) : morph;
  });
  return <Diorama parts={SERVICE_MODELS[service.id].parts} moment={moment} />;
}
