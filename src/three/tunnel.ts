import { type ReactElement, useLayoutEffect, useSyncExternalStore } from "react";

/**
 * The page and the WebGL canvas are separate React trees. A plate sends its
 * scene from the page's tree, and the canvas renders every scene sent in its own.
 */
let sent: readonly ReactElement[] = [];
const listeners = new Set<() => void>();

function send(scenes: readonly ReactElement[]) {
  sent = scenes;
  listeners.forEach((listener) => listener());
}

function listen(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Sends its child into the canvas for as long as it is mounted. The child needs a key. */
export function IntoCanvas({ children }: { children: ReactElement }) {
  // A layout effect, so a scene leaves the canvas in the same commit its plate leaves the page.
  useLayoutEffect(() => {
    send([...sent, children]);
    return () => send(sent.filter((scene) => scene !== children));
  }, [children]);

  return null;
}

/** Every scene sent, rendered where this sits in the canvas. */
export function SentScenes() {
  return useSyncExternalStore(listen, () => sent);
}
