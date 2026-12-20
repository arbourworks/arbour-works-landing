/**
 * The two curved pieces of the Arbour Works mark, traced from the supplied
 * artwork (logos/svg/mark-ink.svg): a 100 unit square with y pointing down.
 * Each piece is a corner, one straight edge, then two cubic curves back.
 */
export const MARK_UNITS = 100;

type Point = readonly [number, number];
type Curve = readonly [number, number, number, number, number, number];

export const MARK_PIECES: readonly { start: Point; edge: Point; curves: readonly Curve[] }[] = [
  { start: [0, 0], edge: [82, 0], curves: [[81, 21, 68, 32, 49, 38], [24, 45, 9, 50, 0, 82]] },
  { start: [100, 100], edge: [18, 100], curves: [[19, 79, 32, 68, 51, 62], [76, 55, 91, 50, 100, 18]] },
];

/** The mark as SVG path data. */
export const MARK_PATH = MARK_PIECES.map(
  ({ start, edge, curves }) =>
    `M${start.join(" ")}L${edge.join(" ")}${curves.map((curve) => `C${curve.join(" ")}`).join("")}Z`,
).join("");
