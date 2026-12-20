import type { ServiceId } from "@/content/services";

/**
 * How far each service block has scrolled, 0..1. The block on the page says
 * how to measure itself, and the 3D bench measures when it draws, so the two
 * are never a frame apart.
 */
const readers = new Map<ServiceId, () => number>();

/** Registers how to read a service block's progress. Returns the function that removes it. */
export function trackProgress(id: ServiceId, read: () => number) {
  readers.set(id, read);
  return () => {
    readers.delete(id);
  };
}

/** A service block's progress now. 0 while the block is not on the page. */
export const readProgress = (id: ServiceId) => readers.get(id)?.() ?? 0;
