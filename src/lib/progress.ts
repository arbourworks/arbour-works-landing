/**
 * Scroll progress of each tracked part of the page, 0..1.
 * The page writes it once per scroll frame. The 3D scenes read it when they draw.
 */
const tracks = new Map<string, number>();

export const writeProgress = (id: string, value: number) => {
  tracks.set(id, value);
};

export const readProgress = (id: string) => tracks.get(id) ?? 0;
