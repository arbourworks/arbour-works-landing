"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import type { ServiceId } from "@/content/services";
import { trackProgress } from "./progress";
import { morphOf, progressPastReadLine } from "./scroll";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * Tracks a service block's scroll progress under its id, for the 3D bench to
 * read. Attach the returned ref to the block. `onMoment` runs at most once
 * per frame with the moment the block's model is showing, and the block, so
 * the caller can restyle it without a render. With reduced motion the model
 * is either unplayed or finished, and so is the moment.
 */
export function useServiceProgress<T extends HTMLElement>(id: ServiceId, onMoment: (moment: number, block: T) => void) {
  const ref = useRef<T>(null);
  const report = useEffectEvent(onMoment);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const block = ref.current;
    if (!block) return;

    const read = () =>
      progressPastReadLine(block.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight });
    const untrack = trackProgress(id, read);

    let frame = 0;
    const update = () => {
      frame = 0;
      const moment = morphOf(read());
      report(reduced ? Math.round(moment) : moment, block);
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
  }, [id, reduced]);

  return ref;
}
