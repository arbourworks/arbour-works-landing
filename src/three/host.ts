import { createContext, use, useEffect, useState } from "react";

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
