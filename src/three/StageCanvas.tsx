"use client";

import { View } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect } from "react";

/**
 * The canvas draws only when asked. Each scene is placed over its page element
 * when a frame is drawn, so anything that moves the page asks for one:
 * scrolling, resizing, and content that changes height without either.
 * So does the graphics context coming back after the browser has lost it.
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
 * The one WebGL canvas on the page. It is fixed over the viewport and every
 * scene draws into the part of it that sits above its own page element.
 * The height uses the large viewport unit so mobile toolbars never resize it.
 */
export default function StageCanvas() {
  return (
    <Canvas
      aria-hidden
      flat
      shadows="percentage"
      frameloop="demand"
      dpr={DPR}
      style={{ position: "fixed", inset: "0 auto auto 0", width: "100vw", height: "100lvh", pointerEvents: "none", zIndex: 10 }}
    >
      <View.Port />
      <DrawWhenNeeded />
    </Canvas>
  );
}
