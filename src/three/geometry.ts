import { ExtrudeGeometry, Matrix4, Shape } from "three";
import { MARK_PIECES, MARK_UNITS } from "@/content/mark";

/** Paper and card are cut with a tight corner. A block is moulded, with a rounder corner and a softened edge. */
const CARD = { corner: 0.012, bevel: 0 };
const BLOCK = { corner: 0.03, bevel: 0.012 };
/** A single-colour part at least this thick is a block. */
const BLOCK_FROM = 0.05;

/**
 * Straight cuts along each curve of an outline. A card's corner is a few
 * pixels across on screen, so a few cuts round it. The mark's curves fill a frame.
 */
const CORNER_CUTS = 8;
const MARK_CUTS = 24;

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
 * Cuts flat outlines out of card lying on the bench: an outline's x stays x,
 * its y points away from the viewer (-z), and `thickness` runs along y,
 * centred on the origin. Material groups: 0 is the two faces, 1 is the edge.
 */
function cutFlat(outlines: Shape | Shape[], thickness: number, cuts: number, bevel = 0) {
  const geometry = new ExtrudeGeometry(outlines, {
    depth: thickness - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 3,
    curveSegments: cuts,
  });
  // Stood up and centred in one pass over the vertices, not two.
  return geometry.applyMatrix4(new Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, bevel - thickness / 2, 0));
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
 * A rectangular part: `width` along x, `thickness` along y, `depth` along z.
 * A thick part in one colour is a moulded block. Anything thin, or with its
 * edge in a second colour, is cut square so that colour stays on the edge.
 */
export const cardGeometry = (width: number, thickness: number, depth: number, twoTone: boolean) =>
  once(`card:${width}:${thickness}:${depth}:${twoTone}`, () => {
    const { corner, bevel } = !twoTone && thickness >= BLOCK_FROM ? BLOCK : CARD;
    return cutFlat(roundedRectangle(width, depth, corner), thickness, CORNER_CUTS, bevel);
  });

/** The two pieces of the mark as outlines, `width` across and `depth` deep, centred on the origin. */
function markOutlines(width: number, depth: number) {
  const x = (value: number) => (value / MARK_UNITS - 0.5) * width;
  const y = (value: number) => (0.5 - value / MARK_UNITS) * depth;

  return MARK_PIECES.map(({ start, edge, curves }) => {
    const outline = new Shape().moveTo(x(start[0]), y(start[1])).lineTo(x(edge[0]), y(edge[1]));
    for (const [ax, ay, bx, by, endX, endY] of curves) {
      outline.bezierCurveTo(x(ax), y(ay), x(bx), y(by), x(endX), y(endY));
    }
    return outline.closePath();
  });
}

/** The whole mark cut from one piece of card, to the same three measures as a rectangular part. */
export const markGeometry = (width: number, thickness: number, depth: number) =>
  once(`mark:${width}:${thickness}:${depth}`, () => cutFlat(markOutlines(width, depth), thickness, MARK_CUTS));

/** The mark's two pieces as separate cards, for a scene that moves them apart. */
export const markPieceGeometries = (width: number, thickness: number, depth: number) =>
  markOutlines(width, depth).map((outline) => cutFlat(outline, thickness, MARK_CUTS));
