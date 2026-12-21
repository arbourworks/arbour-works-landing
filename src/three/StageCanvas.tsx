"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { type CSSProperties, useEffect } from "react";
import { SentScenes } from "./tunnel";

/**
 * Scenes are drawn only when asked. A scene is posed by where its plate is on
 * the page, and redrawn only while the plate is on screen, so anything
 * that moves the page asks for a frame: scrolling, resizing, and content that
 * changes height without either. So does the graphics context coming back
 * after the browser has lost it.
 */
function DrawWhenNeeded() {
  const invalidate = useThree((state) => state.invalidate);
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const draw = () => invalidate();
    const layout = new ResizeObserver(draw);
    layout.observe(document.body);
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", draw);
    gl.domElement.addEventListener("webglcontextrestored", draw);
    return () => {
      layout.disconnect();
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", draw);
      gl.domElement.removeEventListener("webglcontextrestored", draw);
    };
  }, [invalidate, gl]);

  return null;
}

/**
 * Pixels drawn per CSS pixel. An ordinary screen is drawn at one and a half
 * times its size so edges come out smooth. Nothing is drawn above two, which
 * a phone's screen would otherwise ask for.
 */
const DPR: [number, number] = [1.5, 2];

/**
 * The canvas's box: never shown, and out of the page's layout and the
 * pointer's way. It needs a size for R3F to start. A pixel is enough, because
 * drawing a scene grows the canvas to the scene's plate (`SceneView`).
 */
const UNSEEN: CSSProperties = {
  position: "fixed",
  inset: "0 auto auto 0",
  width: 1,
  height: 1,
  visibility: "hidden",
  pointerEvents: "none",
};

/**
 * The one WebGL canvas, and the one graphics context, for every page. It is
 * where scenes are drawn, not where they are seen: each is drawn in its corner
 * and copied into a canvas inside its own plate (`SceneView`), which the
 * browser scrolls with the page.
 */
export default function StageCanvas() {
  return (
    <Canvas aria-hidden flat shadows="percentage" frameloop="demand" dpr={DPR} style={UNSEEN}>
      <SentScenes />
      <DrawWhenNeeded />
    </Canvas>
  );
}
