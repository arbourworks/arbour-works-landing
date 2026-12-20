import { model, type Part } from "../model";
import { journey, piled, resting, riding, yawed } from "./kit";

/**
 * The studio: a stack of ink business cards with lemon edges that fans out
 * as the page scrolls. The top card carries the mark.
 */
const CARD = [0.9, 0.02, 0.55] as const;
const COUNT = 7;
const SPREAD = 11;
/** The point the cards turn about, a third of the way along the stack. */
const PIVOT = [-0.15, 0.09] as const;

const MARK = [0.26, 0.006, 0.26] as const;

const stack: Part[] = Array.from({ length: COUNT }, (_, i) => {
  const y = piled(i, 0, CARD[1]);
  const fan = (i - (COUNT - 1) / 2) * SPREAD;
  const [x, z] = yawed([0, 0], fan, PIVOT);
  return {
    size: CARD,
    face: "ink",
    edge: "lemon",
    keys: journey({ p: [0, y, 0] }, [0.1, 0.9, { p: [x, y, z], r: [0, fan, 0] }]),
  };
});

const mark: Part = {
  size: MARK,
  face: "lemon",
  outline: "mark",
  keys: riding(stack[COUNT - 1].keys, [0, 0], CARD[1] / 2 + resting(MARK[1])),
};

export const cards = model([...stack, mark], { elevation: 50, azimuth: -14, fov: 18 });
