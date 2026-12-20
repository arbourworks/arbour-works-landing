"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import type { ServiceId } from "@/content/services";
import { trackProgress } from "./progress";
import { progressPastReadLine } from "./scroll";

/**
 * Tracks a service block's scroll progress under its id, for the 3D bench to
 * read. Attach the returned ref to the block. `onProgress` runs at most once
 * per frame, with the block, so the caller can restyle it without a render.
 */
export function useServiceProgress<T extends HTMLElement>(
  id: ServiceId,
  onProgress: (progress: number, block: T) => void,
) {
  const ref = useRef<T>(null);
  const report = useEffectEvent(onProgress);

  useEffect(() => {
    const block = ref.current;
    if (!block) return;

    const read = () =>
      progressPastReadLine(block.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight });
    const untrack = trackProgress(id, read);

    let frame = 0;
    const update = () => {
      frame = 0;
      report(read(), block);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      untrack();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [id]);

  return ref;
}
