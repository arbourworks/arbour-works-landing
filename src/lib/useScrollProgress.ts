"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { writeProgress } from "./progress";

type Measure = (box: DOMRect, viewportHeight: number) => number;

/**
 * Tracks an element's scroll progress under `id`.
 * Attach the returned ref to the element. `onProgress` runs at most once per
 * frame, with the element, so the caller can restyle it without a render.
 */
export function useScrollProgress<T extends HTMLElement>(
  id: string,
  measure: Measure,
  onProgress?: (progress: number, element: T) => void,
) {
  const ref = useRef<T>(null);
  const report = useEffectEvent((progress: number, element: T) => onProgress?.(progress, element));

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const progress = measure(element.getBoundingClientRect(), window.innerHeight);
      writeProgress(id, progress);
      report(progress, element);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [id, measure]);

  return ref;
}
