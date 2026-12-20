"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { MARK_PATH, MARK_UNITS } from "@/content/mark";
import { progressThroughViewport } from "@/lib/scroll";
import { useScrollProgress } from "@/lib/useScrollProgress";
import type { SceneName } from "@/three/SceneView";

const SceneView = dynamic(() => import("@/three/SceneView"), { ssr: false });

type Props = {
  scene: SceneName;
  /** `plate` is a dark photographic plate. `page` draws straight onto the section behind it. */
  surface: "plate" | "page";
  className?: string;
};

/**
 * The frame a 3D scene is shown in, seven by five unless `className` gives it
 * a height. It reports its trip through the viewport under the scene's name,
 * which is what the scene plays to. Until the scene has drawn, and for anyone
 * without WebGL, it holds a crop of the mark.
 */
export function Plate({ scene, surface, className = "" }: Props) {
  const [drawn, setDrawn] = useState(false);
  const ref = useScrollProgress<HTMLDivElement>(scene, progressThroughViewport);

  return (
    <div
      ref={ref}
      aria-hidden
      className={`relative aspect-7/5 w-full overflow-hidden ${surface === "plate" ? "plate-ink text-lemon" : ""} ${className}`}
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
      <SceneView scene={scene} onDraw={() => setDrawn(true)} />
    </div>
  );
}
