import { createContext, use, useEffect, useMemo, useState } from "react";
import { PLATE_TRACK } from "./surface";

/** The page element a scene is drawn into. */
export const HostContext = createContext<HTMLElement | null>(null);

function useHost() {
  const host = use(HostContext);
  if (!host) throw new Error("Scenes must be rendered inside a SceneView");
  return host;
}

const aspectOf = (element: HTMLElement) => element.clientWidth / element.clientHeight || 1;

/** Width over height of the scene's frame, kept current as the page resizes. */
export function useFrameAspect() {
  const host = useHost();
  const [aspect, setAspect] = useState(() => aspectOf(host));

  useEffect(() => {
    const observer = new ResizeObserver(() => setAspect(aspectOf(host)));
    observer.observe(host);
    return () => observer.disconnect();
  }, [host]);

  return aspect;
}

type Measure = (box: DOMRect, viewportHeight: number) => number;

/**
 * How far the scene's own frame has scrolled, by `measure`. It is read from
 * the page when asked, so a scene that reads it while drawing is never behind.
 */
export function useFrameProgress(measure: Measure) {
  const host = useHost();
  return () => measure(host.getBoundingClientRect(), window.innerHeight);
}

/** The track the page marks for the scene's frame to travel down, if it marks one. Found once, not on every frame. */
export function useFrameTrack() {
  const host = useHost();
  return useMemo(() => host.closest(`[${PLATE_TRACK}]`), [host]);
}
