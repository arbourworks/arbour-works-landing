import { describe, expect, it } from "vitest";
import {
  benchPosition,
  morphOf,
  passingPlateMoment,
  plateMoment,
  progressPastReadLine,
  progressThroughViewport,
  shouldDrawPlate,
  stepAt,
  travelDownTrack,
} from "./scroll";

const WIDE = { width: 1440, height: 1000 };
const NARROW = { width: 390, height: 1000 };

describe("progressPastReadLine", () => {
  it("starts when the top of the block reaches the middle of a wide screen", () => {
    expect(progressPastReadLine({ top: 600, height: 800 }, WIDE)).toBe(0);
    expect(progressPastReadLine({ top: 500, height: 800 }, WIDE)).toBe(0);
    expect(progressPastReadLine({ top: 100, height: 800 }, WIDE)).toBeCloseTo(0.5);
  });

  it("ends when the bottom of the block reaches the same line", () => {
    expect(progressPastReadLine({ top: -300, height: 800 }, WIDE)).toBe(1);
  });

  it("reads lower down a narrow screen, under the pinned model", () => {
    expect(progressPastReadLine({ top: 700, height: 800 }, NARROW)).toBe(0);
    expect(progressPastReadLine({ top: 500, height: 800 }, NARROW)).toBeCloseTo(0.25);
  });
});

describe("progressThroughViewport", () => {
  it("runs from entering the bottom to leaving the top", () => {
    expect(progressThroughViewport({ top: 1000, height: 500 }, 1000)).toBe(0);
    expect(progressThroughViewport({ top: 250, height: 500 }, 1000)).toBeCloseTo(0.5);
    expect(progressThroughViewport({ top: -500, height: 500 }, 1000)).toBe(1);
  });
});

describe("shouldDrawPlate", () => {
  const frameAt = (top: number) => ({ top, width: 600, height: 400 });

  it("draws visible plates on every frame", () => {
    for (const top of [-399, 300, 999]) {
      expect(shouldDrawPlate(frameAt(top), 1000, false)).toBe(true);
      expect(shouldDrawPlate(frameAt(top), 1000, true)).toBe(true);
    }
  });

  it("prepares one picture even for a jump across several screens", () => {
    for (const top of [-8000, -400, 1000, 8000]) {
      expect(shouldDrawPlate(frameAt(top), 1000, false)).toBe(true);
      expect(shouldDrawPlate(frameAt(top), 1000, true)).toBe(false);
    }
  });

  it("skips hidden plates even before the first draw", () => {
    expect(shouldDrawPlate({ ...frameAt(300), width: 0 }, 1000, false)).toBe(false);
    expect(shouldDrawPlate({ ...frameAt(300), height: 0 }, 1000, false)).toBe(false);
  });
});

describe("passingPlateMoment", () => {
  /**
   * The moment of a 400 px plate whose top is `pageTop` down the page, in a
   * 1000 px viewport, with the page scrolled by `scrolled` of `scrollable`.
   */
  const momentAt = (pageTop: number, scrolled: number, scrollable = 5000) =>
    passingPlateMoment({ top: pageTop - scrolled, height: 400 }, { viewportHeight: 1000, scrolled, scrollable });

  it("plays a plate below the first screen from 0.45 to 1.2 heights into view", () => {
    expect(momentAt(2000, 1180)).toBe(0);
    expect(momentAt(2000, 1330)).toBeCloseTo(0.5);
    expect(momentAt(2000, 1480)).toBe(1);
  });

  it("starts a plate in the first screen from where it rests with the page at the top", () => {
    expect(momentAt(400, 0)).toBe(0);
    expect(momentAt(400, 150)).toBeCloseTo(0.5);
    expect(momentAt(400, 300)).toBe(1);
  });

  it("keeps the usual start for a plate that rests less than 0.45 heights into view", () => {
    expect(momentAt(920, 100)).toBe(0);
    expect(momentAt(920, 400)).toBe(1);
  });

  it("shows the plate finished on a page that cannot scroll", () => {
    expect(momentAt(400, 0, 0)).toBe(1);
  });

  it("opens part played where the page can scroll less than the play distance, and finishes at its end", () => {
    // The page scrolls 200 px, half the plate's height. Play takes three quarters, so a third is played already.
    expect(momentAt(400, 0, 200)).toBeCloseTo(1 / 3);
    expect(momentAt(400, 200, 200)).toBe(1);
  });
});

describe("travelDownTrack", () => {
  /** A 400 px frame `down` px below the top of a 2400 px track, which leaves it 2000 px to travel. */
  const travelAt = (down: number) => travelDownTrack({ top: 100 + down, height: 400 }, { top: 100, height: 2400 });

  it("starts with the frame at the top of its track", () => {
    expect(travelAt(0)).toBe(0);
  });

  it("is half way with the frame half way down", () => {
    expect(travelAt(1000)).toBe(0.5);
  });

  it("ends with the bottom of the frame at the bottom of its track", () => {
    expect(travelAt(2000)).toBe(1);
  });

  it("has no answer for a track with no room to travel", () => {
    expect(travelDownTrack({ top: 100, height: 400 }, { top: 100, height: 400 })).toBeUndefined();
  });
});

describe("plateMoment", () => {
  // Half played by the rule for a plate the page scrolls past, so each rule gives a different answer.
  const frame = { top: 670, height: 400 };
  const page = { viewportHeight: 1000, scrolled: 1000, scrollable: 3000 };

  it("plays by the travel down a track with room, from unplayed at its top", () => {
    expect(plateMoment(frame, { top: 670, height: 2400 }, page)).toBe(0);
    expect(plateMoment(frame, { top: 470, height: 2400 }, page)).toBeCloseTo(0.1);
  });

  it("plays as the page scrolls past where the track has no room, or there is none", () => {
    expect(plateMoment(frame, { top: 670, height: 400 }, page)).toBeCloseTo(0.5);
    expect(plateMoment(frame, null, page)).toBeCloseTo(0.5);
  });
});

describe("the bench", () => {
  const blocks = (...progress: number[]) => [...progress, ...Array<number>(6 - progress.length).fill(0)];

  it("stays on the first model for the whole of the first block", () => {
    expect(benchPosition(blocks(0))).toBe(0);
    expect(benchPosition(blocks(0.5))).toBe(0);
    expect(benchPosition(blocks(1))).toBe(0);
  });

  it("slides to a model as its block arrives, and has it in place before the model plays", () => {
    expect(benchPosition(blocks(1, 0.05))).toBeGreaterThan(0);
    expect(benchPosition(blocks(1, 0.05))).toBeLessThan(1);
    expect(benchPosition(blocks(1, 0.15))).toBe(1);
    expect(morphOf(0.15)).toBe(0);
  });

  it("stops at the last model", () => {
    expect(benchPosition(blocks(1, 1, 1, 1, 1, 1))).toBe(5);
  });
});

describe("steps", () => {
  it("has no step before the model starts", () => {
    expect(stepAt(0, 4)).toBe(-1);
  });

  it("names the step a model is on", () => {
    expect(stepAt(0.01, 4)).toBe(0);
    expect(stepAt(0.49, 4)).toBe(1);
    expect(stepAt(1, 4)).toBe(3);
  });
});
