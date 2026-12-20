"use client";

import { View } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect } from "react";

/** The canvas draws only when asked. Scrolling and resizing both move the views. */
function DrawOnScroll() {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const draw = () => invalidate();
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", draw);
    return () => {
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", draw);
    };
  }, [invalidate]);

  return null;
}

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
      dpr={[1, 1.75]}
      style={{ position: "fixed", inset: "0 auto auto 0", width: "100vw", height: "100lvh", pointerEvents: "none", zIndex: 10 }}
    >
      <View.Port />
      <DrawOnScroll />
    </Canvas>
  );
}
