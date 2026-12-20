"use client";

import { View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type ReactNode, useRef, useState } from "react";
import { cards, letter, process } from "./dioramas";
import { HostContext } from "./host";
import { HeroScene } from "./scenes/HeroScene";
import { EnquiryModel, ScrolledModel } from "./scenes/ModelScene";
import { WorkScene } from "./scenes/WorkScene";

/** Every scene on the page, by the name its plate asks for it with. */
const SCENES = {
  hero: () => <HeroScene />,
  work: () => <WorkScene />,
  process: () => <ScrolledModel model={process} surface="ink" />,
  studio: () => <ScrolledModel model={cards} surface="page" />,
  invitation: () => <ScrolledModel model={letter} surface="page" />,
  enquiry: () => <EnquiryModel />,
} satisfies Record<string, () => ReactNode>;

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

type Props = { scene: SceneName; onDraw: () => void };

/** Draws one scene into the canvas, over the element this component renders. */
export default function SceneView({ scene, onDraw }: Props) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const Scene = SCENES[scene];

  return (
    <View
      // Outside the canvas a View is always a page element, never a three.js group.
      ref={(node) => setHost(node instanceof HTMLElement ? node : null)}
      className="absolute inset-0"
    >
      {host && (
        <HostContext value={host}>
          <Scene />
          <OnFirstDraw onDraw={onDraw} />
        </HostContext>
      )}
    </View>
  );
}
