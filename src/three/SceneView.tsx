"use client";

import { View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type ReactNode, useRef, useState } from "react";
import type { Surface } from "./Bench";
import { STANDALONE_MODELS } from "./dioramas";
import { HostContext } from "./host";
import { HeroScene } from "./scenes/HeroScene";
import { EnquiryModel, ScrolledModel } from "./scenes/ModelScene";
import { WorkScene } from "./scenes/WorkScene";

/** Every scene on the page, by the name its plate asks for it with. Each is drawn on its plate's surface. */
const SCENES = {
  // The hero's sheets fill the frame, so it has no bench.
  hero: () => <HeroScene />,
  work: (surface) => <WorkScene surface={surface} />,
  process: (surface) => <ScrolledModel model={STANDALONE_MODELS.process} surface={surface} />,
  studio: (surface) => <ScrolledModel model={STANDALONE_MODELS.cards} surface={surface} />,
  invitation: (surface) => <ScrolledModel model={STANDALONE_MODELS.letter} surface={surface} />,
  enquiry: (surface) => <EnquiryModel surface={surface} />,
} satisfies Record<string, (surface: Surface) => ReactNode>;

export type SceneName = keyof typeof SCENES;

/** Tells the page once the scene has been drawn, so it can drop its poster. */
function OnFirstDraw({ onDraw }: { onDraw: () => void }) {
  const drawn = useRef(false);

  useFrame(() => {
    if (drawn.current) return;
    drawn.current = true;
    onDraw();
  });

  return null;
}

type Props = { scene: SceneName; surface: Surface; onDraw: () => void };

/** Draws one scene into the canvas, over the element this component renders. */
export default function SceneView({ scene, surface, onDraw }: Props) {
  const [host, setHost] = useState<HTMLElement | null>(null);

  return (
    <View
      // Outside the canvas a View is always a page element, never a three.js group.
      ref={(node) => setHost(node instanceof HTMLElement ? node : null)}
      className="absolute inset-0"
    >
      {host && (
        <HostContext value={host}>
          {SCENES[scene](surface)}
          <OnFirstDraw onDraw={onDraw} />
        </HostContext>
      )}
    </View>
  );
}
