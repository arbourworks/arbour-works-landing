import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import { SERVICES } from "@/content/services";
import { readProgress } from "@/lib/progress";
import { benchPosition, morphOf, snapToStep } from "@/lib/scroll";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { Bench } from "../Bench";
import { Diorama } from "../Diorama";
import { BENCH_ENVELOPE, BENCH_SHOT, SERVICE_MODELS } from "../dioramas";
import { Rig } from "../Rig";
import { useFollow } from "../useFollow";

/** Distance between models on the bench. The next one enters as the last one leaves. */
const SPACING = 7;

const summedProgress = () => SERVICES.reduce((sum, service) => sum + readProgress(service.id), 0);

/**
 * The six service models stand in a row on one bench. Scrolling plays the
 * model beside the service being read, then slides the bench to the next.
 */
export function WorkScene() {
  const reduced = usePrefersReducedMotion();
  const bench = useRef<Group>(null);
  const models = useRef<(Group | null)[]>([]);
  const position = useFollow(() => benchPosition(summedProgress(), SERVICES.length));

  useFrame(() => {
    const at = position();
    if (bench.current) bench.current.position.x = -at * SPACING;
    models.current.forEach((model, index) => {
      if (model) model.visible = Math.abs(index - at) < 1;
    });
  });

  return (
    <>
      <Rig envelope={BENCH_ENVELOPE} shot={BENCH_SHOT} />
      <Bench shadow={0.55} />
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

function ServiceModel({ service, snap }: { service: (typeof SERVICES)[number]; snap: boolean }) {
  const moment = useFollow(() => {
    const morph = morphOf(readProgress(service.id));
    return snap ? snapToStep(morph, service.steps.length) : morph;
  });
  return <Diorama parts={SERVICE_MODELS[service.id].parts} moment={moment} />;
}
