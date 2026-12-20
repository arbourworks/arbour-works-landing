import type { Model, Part } from "../model";
import { appear, BENCH_SHOT, journey, leaningBoard, resting, SHEET, topOf } from "./kit";

/**
 * How a job runs, as four things in a row: the spreadsheet we start from, the
 * written quote, the first prototype, and the folder handed over at the end.
 * Each one arrives in turn. The steps between them are uneven on purpose:
 * they are set so the gaps look even from the camera, which sees the
 * standing screen lean towards the folder.
 */
const STATION_X = [-1.76, -0.74, 0.32, 1.76];

const SPREADSHEET = [0.78, SHEET, 1.02] as const;
const spreadsheet: Part[] = [
  { size: SPREADSHEET, face: "ivory", keys: journey({ p: [STATION_X[0], resting(SHEET), 0] }) },
  ...[-0.3, -0.1, 0.1, 0.3].map(
    (z): Part => ({
      size: [0.6, 0.008, 0.07],
      face: "stone",
      keys: journey({ p: [STATION_X[0], resting(0.008, topOf(SHEET)), z] }),
    }),
  ),
];

const QUOTE = [0.72, 0.02, 0.98] as const;
const BAND = [0.72, 0.008, 0.2] as const;
const quote: Part[] = [
  { size: QUOTE, face: "ink", keys: appear({ p: [STATION_X[1], resting(QUOTE[1]), 0] }, 0.08, 0.24) },
  {
    size: BAND,
    face: "lemon",
    keys: appear({ p: [STATION_X[1], resting(BAND[1], topOf(QUOTE[1])), QUOTE[2] / 2 - BAND[2] / 2] }, 0.2, 0.3),
  },
];

const SCREEN = [0.86, 0.04, 0.6] as const;
const board = leaningBoard(SCREEN, 74, [STATION_X[2], 0.14]);
const PANE = [0.52, 0.008, 0.3] as const;
const prototype: Part[] = [
  { size: SCREEN, face: "ink", edge: "lemon", keys: appear({ p: board.centre, r: board.rotation }, 0.32, 0.48) },
  { size: PANE, face: "ivory", keys: appear({ p: board.face(-0.1, 0.04, PANE[1]), r: board.rotation }, 0.46, 0.56) },
];

const FOLDER = [0.9, 0.04, 1.1] as const;
const FILES = [0.74, 0.03, 0.92] as const;
const NOTES = [0.6, SHEET, 0.8] as const;
const TIE = [0.16, 0.01, 0.84] as const;
const filesTop = topOf(FILES[1], topOf(FOLDER[1]));
const handover: Part[] = [
  { size: FOLDER, face: "ink", edge: "lemon", keys: appear({ p: [STATION_X[3], resting(FOLDER[1]), 0] }, 0.58, 0.7) },
  { size: FILES, face: "stone", keys: appear({ p: [STATION_X[3], resting(FILES[1], topOf(FOLDER[1])), 0] }, 0.68, 0.78) },
  { size: NOTES, face: "ivory", keys: appear({ p: [STATION_X[3], resting(SHEET, filesTop), 0] }, 0.76, 0.86) },
  {
    size: TIE,
    face: "lemon",
    keys: appear({ p: [STATION_X[3] + 0.12, resting(TIE[1], topOf(SHEET, filesTop)), 0] }, 0.86, 0.98),
  },
];

export const process: Model = { parts: [...spreadsheet, ...quote, ...prototype, ...handover], shot: BENCH_SHOT };
