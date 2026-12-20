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
} as const satisfies Record<string, Surface>;

export type SceneName = keyof typeof SURFACE;
