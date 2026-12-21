"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { type SceneName, SURFACE } from "@/three/surface";
import { Without3D } from "./Without3D";

const SceneView = dynamic(() => import("@/three/SceneView"), { ssr: false });

type Props = {
  scene: SceneName;
  className?: string;
};

/**
 * The frame a 3D scene is shown in, seven by five unless `className` gives it
 * a height. A still of the scene covers the canvas until its first draw.
 */
export function Plate({ scene, className = "" }: Props) {
  return (
    <div
      aria-hidden
      className={`relative aspect-7/5 w-full overflow-hidden ${SURFACE[scene] === "plate" ? "bg-ink" : ""} ${className}`}
    >
      <Without3D>
        <SceneView scene={scene} />
      </Without3D>
      {scene === "hero" ? (
        <div className="pointer-events-none absolute inset-0 transition-opacity [container-type:size] peer-data-ready:opacity-0">
          <div className="hero-still size-full bg-ink bg-cover bg-center" />
        </div>
      ) : (
        <Image
          src={`/scenes/${scene}.webp`}
          alt=""
          fill
          unoptimized
          className="pointer-events-none object-cover peer-data-ready:hidden"
        />
      )}
    </div>
  );
}
