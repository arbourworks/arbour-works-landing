import { MathUtils } from "three";
import type { Shot } from "../camera";
import type { Key } from "../model";

/** Authoring helpers for the models. Positions are in bench units: x right, y up, z towards the viewer. */

type Triple = readonly [number, number, number];
type Point = readonly [x: number, z: number];

/** Thickness of a sheet of paper. */
export const SHEET = 0.012;
/**
 * Air between any two parts that rest on each other. Faces never share a
 * plane, so nothing can z-fight.
 */
export const GAP = 0.004;

/** The three-quarter view the bench models are photographed from. */
export const BENCH_SHOT: Shot = { elevation: 36, azimuth: -22, fov: 16 };

/** Top of a pile of `count` things, each `thickness` tall, on a surface. */
export const pileTop = (count: number, surface = 0, thickness = SHEET) => surface + count * (thickness + GAP);

/** Top of one thing `thickness` tall resting on a surface: where the next thing can rest. */
export const topOf = (thickness: number, surface = 0) => pileTop(1, surface, thickness);

/** Centre height of a part of `thickness` resting on a surface. */
export const resting = (thickness: number, surface = 0) => surface + GAP + thickness / 2;

/** Centre height of thing `n` (from 0) in a pile on a surface. */
export const piled = (n: number, surface = 0, thickness = SHEET) => resting(thickness, pileTop(n, surface, thickness));

type Placement = Omit<Key, "at">;
type Leg = readonly [start: number, end: number, to: Placement];

/**
 * A part's path through the story: it starts at `from`, and for each leg
 * waits until `start`, then travels to `to`, arriving at `end`.
 * With no legs the part never moves.
 */
export function journey(from: Placement, ...legs: Leg[]): Key[] {
  const keys: Key[] = [{ ...from, at: 0 }];
  let here = from;
  for (const [start, end, to] of legs) {
    keys.push({ ...here, at: start, lift: 0 }, { ...to, at: end });
    here = to;
  }
  return keys;
}

/** A part that grows in where it stands, then may travel on. */
export const appear = (at: Placement, start: number, end: number, ...legs: Leg[]) =>
  journey({ ...at, s: 0 }, [start, end, at], ...legs);

/** A point on the bench turned by `degrees` about `about`, the way a part's yaw turns it. */
export function yawed([x, z]: Point, degrees: number, about: Point = [0, 0]): [x: number, z: number] {
  const angle = MathUtils.degToRad(degrees);
  const [dx, dz] = [x - about[0], z - about[1]];
  return [
    about[0] + dx * Math.cos(angle) + dz * Math.sin(angle),
    about[1] - dx * Math.sin(angle) + dz * Math.cos(angle),
  ];
}

/**
 * The path of a part that lies on a flat carrier and goes wherever it goes.
 * `offset` is where the rider sits from the carrier's centre before any yaw.
 */
export const riding = (carrier: readonly Key[], offset: Point, carrierThickness: number, riderThickness: number): Key[] =>
  carrier.map((key) => {
    const centre: Point = [key.p[0], key.p[2]];
    const [x, z] = yawed([centre[0] + offset[0], centre[1] + offset[1]], key.r?.[1] ?? 0, centre);
    return { ...key, p: [x, key.p[1] + carrierThickness / 2 + resting(riderThickness), z] };
  });

/**
 * A board leaning back from the viewer, such as a screen or a sign, standing
 * with the middle of its bottom edge at `foot`. `tilt` is in degrees: 0 lies
 * flat, 90 stands upright. Gives the board's own placement and a way to fix
 * things to its face.
 */
export function leaningBoard(size: Triple, tilt: number, foot: Point) {
  const angle = MathUtils.degToRad(tilt);
  const [, thickness, depth] = size;
  const centre: Triple = [
    foot[0],
    GAP + (depth / 2) * Math.sin(angle) + (thickness / 2) * Math.cos(angle),
    foot[1] - (depth / 2) * Math.cos(angle),
  ];
  const rotation: Triple = [tilt, 0, 0];

  return {
    centre,
    rotation,
    /** Centre of a part of `partThickness` fixed to the face, `u` across and `v` up from the board's middle. */
    face(u: number, v: number, partThickness: number): Triple {
      const off = thickness / 2 + GAP + partThickness / 2;
      return [
        centre[0] + u,
        centre[1] + v * Math.sin(angle) + off * Math.cos(angle),
        centre[2] - v * Math.cos(angle) + off * Math.sin(angle),
      ];
    },
  };
}
