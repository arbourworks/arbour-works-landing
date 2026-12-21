"use client";

import { View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { type ReactNode, useRef, useState } from "react";
import { SERVICE_MODELS, STANDALONE_MODELS } from "./dioramas";
import { HostContext } from "./host";
import type { Model } from "./model";
import { HeroScene } from "./scenes/HeroScene";
import { EnquiryModel, ScrolledModel } from "./scenes/ModelScene";
import { WorkScene } from "./scenes/WorkScene";
import { type SceneName, type Surface, SURFACE } from "./surface";

type Draw = (surface: Surface) => ReactNode;

/**
 * Every scene on the page, by the name its plate asks for it with. A model is
 * played by the scroll of its frame, and a function draws a scene of its own.
 * Each is drawn on its plate's surface.
 */
const SCENES = {
  // The hero's sheets fill the frame, so it has no bench.
  hero: () => <HeroScene />,
  work: (surface) => <WorkScene surface={surface} />,
  process: STANDALONE_MODELS.process,
  studio: STANDALONE_MODELS.cards,
  invitation: STANDALONE_MODELS.letter,
  enquiry: (surface) => <EnquiryModel surface={surface} />,
  map: STANDALONE_MODELS.map,
  ...SERVICE_MODELS,
} satisfies Record<SceneName, Model | Draw>;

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
  const entry = SCENES[scene];
  const surface = SURFACE[scene];

  return (
    <View
      // Outside the canvas a View is always a page element, never a three.js group.
      ref={(node) => setHost(node instanceof HTMLElement ? node : null)}
      className="absolute inset-0"
    >
      {host && (
        <HostContext value={host}>
          {typeof entry === "function" ? entry(surface) : <ScrolledModel model={entry} surface={surface} />}
          <OnFirstDraw onDraw={onDraw} />
        </HostContext>
      )}
    </View>
  );
}
