"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { MARK_PATH, MARK_UNITS } from "@/content/mark";
import type { SceneName } from "@/three/SceneView";
import { Without3D } from "./Without3D";

const SceneView = dynamic(() => import("@/three/SceneView"), { ssr: false });

type Props = {
  scene: SceneName;
  /** `plate` is a dark photographic plate. `page` draws straight onto the section behind it. */
  surface: "plate" | "page";
  className?: string;
};

/**
 * The frame a 3D scene is shown in, seven by five unless `className` gives it
 * a height. Until the scene has drawn, and for anyone whose browser cannot
 * run it, the frame holds a crop of the mark.
 */
export function Plate({ scene, surface, className = "" }: Props) {
  const [drawn, setDrawn] = useState(false);

  return (
    <div
      aria-hidden
      className={`relative aspect-7/5 w-full overflow-hidden ${surface === "plate" ? "bg-ink text-lemon" : ""} ${className}`}
    >
      {!drawn && (
        <svg
          className="absolute inset-0 size-full"
          viewBox={`0 0 ${MARK_UNITS} ${MARK_UNITS}`}
          preserveAspectRatio="xMidYMid slice"
        >
          <path d={MARK_PATH} fill="currentColor" />
        </svg>
      )}
      <Without3D>
        <SceneView scene={scene} onDraw={() => setDrawn(true)} />
      </Without3D>
    </div>
  );
}
