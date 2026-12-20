import { ExtrudeGeometry, Shape } from "three";
import { MARK_PIECES, MARK_UNITS } from "@/content/mark";

const CORNER_RADIUS = 0.012;
const BEVEL = 0.004;
/** Sheets thinner than this are paper and get no bevel. */
const BEVEL_MIN_THICKNESS = 0.03;

function roundedRectangle(width: number, depth: number, radius: number) {
  const x = width / 2;
  const y = depth / 2;
  const r = Math.min(radius, x, y);
  return new Shape()
    .moveTo(-x + r, -y)
    .lineTo(x - r, -y)
    .quadraticCurveTo(x, -y, x, -y + r)
    .lineTo(x, y - r)
    .quadraticCurveTo(x, y, x - r, y)
    .lineTo(-x + r, y)
    .quadraticCurveTo(-x, y, -x, y - r)
    .lineTo(-x, -y + r)
    .quadraticCurveTo(-x, -y, -x + r, -y);
}

/**
 * Extrudes a flat outline into a piece of card lying on the bench:
 * the outline's x stays x, its y points away from the viewer (-z), and
 * `thickness` runs along y, centred on the origin.
 * Material groups: 0 is the two faces, 1 is the cut edge.
 */
function extrudeFlat(outline: Shape, thickness: number) {
  const bevel = thickness >= BEVEL_MIN_THICKNESS ? BEVEL : 0;
  const geometry = new ExtrudeGeometry(outline, {
    depth: thickness - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: 24,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, bevel - thickness / 2, 0);
  return geometry;
}

const cards = new Map<string, ExtrudeGeometry>();

/** A rectangular card: `width` along x, `depth` along z, `thickness` along y. */
export function cardGeometry(width: number, thickness: number, depth: number) {
  const key = `${width}:${thickness}:${depth}`;
  let geometry = cards.get(key);
  if (!geometry) {
    geometry = extrudeFlat(roundedRectangle(width, depth, CORNER_RADIUS), thickness);
    cards.set(key, geometry);
  }
  return geometry;
}

/** One piece of the mark as card. The whole mark spans `size` and is centred on the origin. */
export function markPieceGeometry(piece: 0 | 1, size: number, thickness: number) {
  const scale = size / MARK_UNITS;
  const x = (value: number) => (value - MARK_UNITS / 2) * scale;
  const y = (value: number) => (MARK_UNITS / 2 - value) * scale;

  const { start, edge, curves } = MARK_PIECES[piece];
  const outline = new Shape().moveTo(x(start[0]), y(start[1])).lineTo(x(edge[0]), y(edge[1]));
  for (const [ax, ay, bx, by, endX, endY] of curves) {
    outline.bezierCurveTo(x(ax), y(ay), x(bx), y(by), x(endX), y(endY));
  }
  outline.closePath();
  return extrudeFlat(outline, thickness);
}
