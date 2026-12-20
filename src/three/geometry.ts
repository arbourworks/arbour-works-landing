import { ExtrudeGeometry, Shape } from "three";
import { MARK_PIECES, MARK_UNITS } from "@/content/mark";

const CORNER_RADIUS = 0.012;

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

const BEVEL = 0.006;
/** Blocks at least this thick get a softened top edge. Paper and thin card stay square. */
const BEVEL_FROM = 0.05;

/**
 * Cuts flat outlines out of card lying on the bench: an outline's x stays x,
 * its y points away from the viewer (-z), and `thickness` runs along y,
 * centred on the origin. Material groups: 0 is the two faces, 1 is the edge.
 */
function cutFlat(outlines: Shape | Shape[], thickness: number, softened = false) {
  const bevel = softened ? BEVEL : 0;
  const geometry = new ExtrudeGeometry(outlines, {
    depth: thickness - bevel * 2,
    bevelEnabled: softened,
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

const cut = new Map<string, ExtrudeGeometry>();

function once(key: string, make: () => ExtrudeGeometry) {
  let geometry = cut.get(key);
  if (!geometry) {
    geometry = make();
    cut.set(key, geometry);
  }
  return geometry;
}

/**
 * A rectangular card: `width` along x, `thickness` along y, `depth` along z.
 * A thick block in one colour gets a softened edge. A card with its edge in a
 * second colour is cut square, so that colour stays on the edge.
 */
export const cardGeometry = (width: number, thickness: number, depth: number, twoTone: boolean) =>
  once(`card:${width}:${thickness}:${depth}:${twoTone}`, () =>
    cutFlat(roundedRectangle(width, depth, CORNER_RADIUS), thickness, !twoTone && thickness >= BEVEL_FROM),
  );

/** The two pieces of the mark as outlines. The whole mark spans `size` and is centred on the origin. */
function markOutlines(size: number) {
  const scale = size / MARK_UNITS;
  const x = (value: number) => (value - MARK_UNITS / 2) * scale;
  const y = (value: number) => (MARK_UNITS / 2 - value) * scale;

  return MARK_PIECES.map(({ start, edge, curves }) => {
    const outline = new Shape().moveTo(x(start[0]), y(start[1])).lineTo(x(edge[0]), y(edge[1]));
    for (const [ax, ay, bx, by, endX, endY] of curves) {
      outline.bezierCurveTo(x(ax), y(ay), x(bx), y(by), x(endX), y(endY));
    }
    return outline.closePath();
  });
}

/** The whole mark cut from one piece of card. */
export const markGeometry = (size: number, thickness: number) =>
  once(`mark:${size}:${thickness}`, () => cutFlat(markOutlines(size), thickness));

/** The mark's two pieces as separate cards, for a scene that moves them apart. */
export const markPieceGeometries = (size: number, thickness: number) =>
  markOutlines(size).map((outline) => cutFlat(outline, thickness));
