import { MathUtils } from "three";
import type { Model, Part } from "../model";
import { appear, journey, resting, riding, SHEET, topOf } from "./kit";

/**
 * Where the studio is: the streets around 11 Wilson Street, South Yarra, as a
 * plan cut from card. The streets are the gaps between the blocks.
 * Unplayed: the plan lies flat, every block a sheet of paper.
 * Played: the blocks rise, the ones by the station first, then the studio's
 * marker lands on its address.
 *
 * The plan is simplified from OpenStreetMap data (© OpenStreetMap
 * contributors). It is measured in metres from the office: `u` runs east
 * along Wilson Street and `v` north along Chapel Street.
 */
type Spot = readonly [u: number, v: number];
type Rect = readonly [west: number, south: number, east: number, north: number];

/** Metres of street to one bench unit. */
const METRES = 200;
/** The plan's edges. */
const PLAN: Rect = [-530, -150, 340, 545];
const [, SOUTH_EDGE, EAST_EDGE] = PLAN;
/**
 * Where the middle of the plan sits on the bench, x then z. Centred, the far
 * left corner, where the station is, would lie at the dim edge of the key
 * light's pool. This far right and forward, the light falls away evenly at
 * the two dimmest corners.
 */
const PLAN_MIDDLE_AT = [0.22, 0.16] as const;

const halfWay = (a: Spot, b: Spot): Spot => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const middleOf = ([west, south, east, north]: Rect) => halfWay([west, south], [east, north]);
const metresBetween = (a: Spot, b: Spot) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** A spot of the plan as a place on the bench, x then z. North is away from the viewer. */
function onBench([u, v]: Spot) {
  const [middleU, middleV] = middleOf(PLAN);
  return [PLAN_MIDDLE_AT[0] + (u - middleU) / METRES, PLAN_MIDDLE_AT[1] + (middleV - v) / METRES] as const;
}

/** A rectangle of the plan as a part lying on the bench: its width and depth, and where its middle is. */
function footprint(rect: Rect) {
  const [west, south, east, north] = rect;
  const [x, z] = onBench(middleOf(rect));
  return { width: (east - west) / METRES, depth: (north - south) / METRES, x, z };
}

/** A rectangle of stone card laid flat. Open ground and the railway are stone, and never rise. */
function ground(rect: Rect, thickness: number): Part {
  const { width, depth, x, z } = footprint(rect);
  return { size: [width, thickness, depth], face: "stone", keys: journey({ p: [x, resting(thickness), z] }) };
}

/**
 * A built block and the height it rises to. Heights are not to scale: the
 * towers north of Toorak Road stand tallest, the Jam Factory and the blocks
 * by the station a step lower, and the houses lowest.
 */
type Block = readonly [where: Rect, height: number];

/** The office is on this block, between Bray Street and Palfreyman Street. Wilson Street runs along its south side. */
const OFFICE_BLOCK: Block = [[-66, -10, 141, 48], 0.06];

const BLOCKS: readonly Block[] = [
  // West of Osborne Street.
  [[-530, 220, -489, 442], 0.06],
  [[-530, -150, -489, 206], 0.05],
  // North of Toorak Road, west to east. The third reaches the corner of Chapel Street and the fourth is the Como Centre.
  [[-530, 466, -462, 545], 0.08],
  [[-397, 466, -319, 545], 0.14],
  [[-305, 466, -138, 545], 0.18],
  [[-114, 466, 4, 545], 0.12],
  [[18, 466, 90, 545], 0.07],
  [[104, 466, 149, 545], 0.06],
  [[284, 466, 340, 545], 0.05],
  // Between Toorak Road and the curve of the railway, west of Chapel Street.
  [[-392, 395, -340, 442], 0.08],
  [[-368, 326, -340, 391], 0.06],
  [[-326, 281, -239, 442], 0.1],
  [[-225, 284, -138, 442], 0.08],
  [[-225, 232, -138, 270], 0.07],
  // West of Chapel Street, from Arthur Street south past Grosvenor Street.
  [[-427, 101, -138, 182], 0.06],
  [[-427, -20, -378, 87], 0.05],
  [[-364, -20, -138, 87], 0.06],
  [[-427, -109, -378, -34], 0.05],
  [[-364, -109, -266, -34], 0.06],
  [[-169, -109, -138, -34], 0.07],
  [[-427, -150, -138, -123], 0.05],
  // East of Chapel Street, between Toorak Road and the railway.
  [[-114, 355, -79, 442], 0.08],
  [[-114, 221, -79, 341], 0.07],
  [[-65, 355, -16, 442], 0.06],
  [[-65, 221, -16, 341], 0.05],
  [[-2, 355, 90, 442], 0.06],
  [[-2, 221, 90, 341], 0.05],
  [[104, 178, 187, 442], 0.06],
  [[201, 218, 255, 442], 0.05],
  [[269, 299, 340, 442], 0.06],
  [[269, 218, 340, 285], 0.05],
  [[220, 95, 323, 204], 0.06],
  // The Jam Factory, stepped back from the railway.
  [[-114, 62, -30, 150], 0.1],
  [[-26, 62, 60, 121], 0.09],
  [[64, 62, 150, 87], 0.07],
  // Garden Street to Wilson Street.
  [[-114, -10, -80, 48], 0.07],
  OFFICE_BLOCK,
  [[155, -10, 206, 48], 0.05],
  [[220, -10, 323, 24], 0.06],
  // Wilson Street to Ellis Street and Simmons Street.
  [[-114, -51, -80, -24], 0.07],
  [[-66, -51, 141, -24], 0.05],
  [[155, -130, 206, -24], 0.06],
  [[220, -150, 323, -24], 0.05],
  // Ellis Street to Simmons Street.
  [[-114, -130, -80, -65], 0.06],
  [[-66, -130, 75, -65], 0.08],
];

const STATION: Rect = [-457, 461, -408, 545];

/** The blocks rise in a wave that leaves the station at WAVE_STARTS and has raised the furthest block by WAVE_ENDS. */
const WAVE_STARTS = 0.06;
const WAVE_ENDS = 0.82;
/** How much of the story one block takes to rise. */
const RISE = 0.2;

const fromStation = (where: Rect) => metresBetween(middleOf(STATION), middleOf(where));
const FURTHEST = Math.max(...BLOCKS.map(([where]) => fromStation(where)));

/**
 * A block is ivory card with a stone cut edge, like mount board. It lies as
 * flat as a sheet of paper until the wave reaches it, then rises to its
 * height where it stands.
 */
const blocks: Part[] = BLOCKS.map(([where, height]) => {
  const { width, depth, x, z } = footprint(where);
  const start = WAVE_STARTS + (WAVE_ENDS - RISE - WAVE_STARTS) * (fromStation(where) / FURTHEST);
  return {
    size: [width, height, depth],
    face: "ivory",
    edge: "stone",
    keys: journey({ p: [x, resting(SHEET), z], s: [1, SHEET / height, 1] }, [
      start,
      start + RISE,
      { p: [x, resting(height), z] },
    ]),
  };
});

/** Rockley Gardens, South Yarra Siding, Grosvenor Reserve, Surrey Park and Dyeworks Park. */
const PARKS: readonly Rect[] = [
  [153, 466, 280, 545],
  [-441, 196, -403, 325],
  [-262, -109, -173, -34],
  [104, 137, 206, 174],
  [79, -130, 141, -65],
];
const parks = PARKS.map((park) => ground(park, SHEET));

/** The station stands a little above the lines that run into it. */
const station = ground(STATION, 0.04);

/** Thickness of the card the railway lines are cut from. */
const TRACK = 0.02;
/** Both lines leave the station here, just short of it. */
const STATION_END = 457;

/** The Sandringham line runs straight south from the station to the edge of the plan. */
const sandringham = ground([-457, SOUTH_EDGE, -445, STATION_END], TRACK);

/**
 * The lines to Hawksburn leave the station beside it and curve east. These
 * are the bends of their centre line, which is drawn as straight strips.
 */
const HAWKSBURN_BENDS: readonly Spot[] = [
  [-423, STATION_END],
  [-395, 341],
  [-330, 263],
  [-250, 222],
  [-165, 203],
  [17, 153],
  [EAST_EDGE, 34],
];
/** Width of the strips, in metres. */
const HAWKSBURN_WIDTH = 20;
/** Each strip stops this many metres short of the bend at either end, so two strips never meet inside the curve. */
const SHORT_OF_BEND = 3;

const hawksburn: Part[] = HAWKSBURN_BENDS.slice(1).map((to, index) => {
  const from = HAWKSBURN_BENDS[index];
  const [x, z] = onBench(halfWay(from, to));
  // A strip lies along x. Yaw turns it anticlockwise seen from above, the way a heading turns from east towards north.
  const heading = MathUtils.radToDeg(Math.atan2(to[1] - from[1], to[0] - from[0]));
  return {
    size: [(metresBetween(from, to) - 2 * SHORT_OF_BEND) / METRES, TRACK, HAWKSBURN_WIDTH / METRES],
    face: "stone",
    keys: journey({ p: [x, resting(TRACK), z], r: [0, heading, 0] }),
  };
});

/**
 * The studio's marker: a block of ink card with a lemon edge, like a stack of
 * its business cards, carrying the mark. It lands last. It is larger than the
 * building, so it can be found on a phone.
 */
const MARKER = [0.36, 0.16, 0.25] as const;
const MARK = [0.2, 0.006, 0.2] as const;
/** Where the marker stands: the middle of the office's frontage on Wilson Street, half way back through its block. */
const MARKER_AT: Spot = [-12, middleOf(OFFICE_BLOCK[0])[1]];

const [markerX, markerZ] = onBench(MARKER_AT);
const marker: Part = {
  size: MARKER,
  face: "ink",
  edge: "lemon",
  keys: appear({ p: [markerX, resting(MARKER[1], topOf(OFFICE_BLOCK[1])), markerZ] }, 0.84, 0.97),
};
const mark: Part = {
  size: MARK,
  face: "lemon",
  outline: "mark",
  keys: riding(marker.keys, [0, 0], MARKER[1], MARK[1]),
};

/** The street grid is turned nine degrees from north. The camera swings the same nine, so north is straight up the plate. */
const GRID_TURN = 9;

export const map: Model = {
  parts: [...blocks, ...parks, station, sandringham, ...hawksburn, marker, mark],
  shot: { elevation: 52, azimuth: GRID_TURN, fov: 16 },
};
