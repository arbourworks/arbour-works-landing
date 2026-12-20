"use client";

import dynamic from "next/dynamic";
import { Without3D } from "./Without3D";

const StageCanvas = dynamic(() => import("@/three/StageCanvas"), { ssr: false });

/** The page's one WebGL canvas, loaded after the page itself. */
export function Stage() {
  return (
    <Without3D>
      <StageCanvas />
    </Without3D>
  );
}
