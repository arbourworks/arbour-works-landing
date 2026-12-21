"use client";

import dynamic from "next/dynamic";
import { MARK_PATH, MARK_UNITS } from "@/content/mark";
import { type SceneName, SURFACE } from "@/three/surface";
import { Without3D } from "./Without3D";

const SceneView = dynamic(() => import("@/three/SceneView"), { ssr: false });

type Props = {
  scene: SceneName;
  className?: string;
};

/**
 * The frame a 3D scene is shown in, seven by five unless `className` gives it
 * a height. The mark stays in place until WebGL is ready, or permanently
 * if the browser cannot run the scene.
 */
export function Plate({ scene, className = "" }: Props) {
  return (
    <div
      aria-hidden
      className={`relative aspect-7/5 w-full overflow-hidden ${SURFACE[scene] === "plate" ? "bg-ink text-lemon" : ""} ${className}`}
    >
      <Without3D>
        <SceneView scene={scene} />
      </Without3D>
      <svg
        className="absolute inset-0 size-full peer-data-ready:hidden"
        viewBox={`0 0 ${MARK_UNITS} ${MARK_UNITS}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <path d={MARK_PATH} fill="currentColor" />
      </svg>
    </div>
  );
}
