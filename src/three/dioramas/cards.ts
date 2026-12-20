import type { Part } from "../Diorama";
import { journey, model, piled } from "./kit";

/**
 * The studio: a stack of ink business cards with lemon edges that fans out
 * as the page scrolls.
 */
const CARD = [0.9, 0.02, 0.55] as const;
const COUNT = 7;
const SPREAD = 11;
/** The point the cards turn about, a third of the way along the stack. */
const PIVOT = [-0.15, 0.09] as const;

/** Centre of a card turned by `degrees` about the pivot. */
const turned = (degrees: number) => {
  const angle = (degrees * Math.PI) / 180;
  const [x, z] = [-PIVOT[0], -PIVOT[1]];
  return [PIVOT[0] + x * Math.cos(angle) + z * Math.sin(angle), PIVOT[1] - x * Math.sin(angle) + z * Math.cos(angle)] as const;
};

const parts: Part[] = Array.from({ length: COUNT }, (_, i) => {
  const y = piled(i, 0, CARD[1]);
  const fan = (i - (COUNT - 1) / 2) * SPREAD;
  const [x, z] = turned(fan);
  return {
    size: CARD,
    face: "ink",
    edge: "lemon",
    keys: journey({ p: [0, y, 0] }, [0.1, 0.9, { p: [x, y, z], r: [0, fan, 0] }]),
  };
});

export const cards = model(parts, { elevation: 50, azimuth: -14, fov: 18, margin: 1.1 });
