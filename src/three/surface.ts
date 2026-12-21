import type { ServiceId } from "@/content/services";

/** What a scene is drawn on. `plate` is a dark photographic plate. `page` is the section of the page behind it. */
export type Surface = "plate" | "page";

/**
 * Every scene on the site, and what it is drawn on. Nothing here loads
 * three.js, so the page can read it before the 3D arrives.
 */
export const SURFACE = {
  hero: "plate",
  work: "plate",
  process: "plate",
  enquiry: "plate",
  studio: "page",
  invitation: "page",
  map: "plate",
  // Each service's model on a plate of its own. Every service must have one.
  integration: "plate",
  quoting: "plate",
  portal: "plate",
  orders: "plate",
  brand: "plate",
  saas: "plate",
} as const satisfies Record<string, Surface> & Record<ServiceId, Surface>;

export type SceneName = keyof typeof SURFACE;

/**
 * The attribute on the element a pinned plate travels down. The page sets it
 * and the plate's scene looks for it.
 */
export const PLATE_TRACK = "data-plate-track";
