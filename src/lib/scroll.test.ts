import { describe, expect, it } from "vitest";
import {
  benchPosition,
  heightsIntoViewport,
  morphOf,
  progressPastReadLine,
  progressThroughViewport,
  snapToStep,
  stepAt,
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

describe("heightsIntoViewport", () => {
  it("is 0 as the top enters and 1 once the box is wholly in view", () => {
    expect(heightsIntoViewport({ top: 1000, height: 400 }, 1000)).toBe(0);
    expect(heightsIntoViewport({ top: 600, height: 400 }, 1000)).toBe(1);
  });

  it("keeps counting as the box climbs, so a box near the end of the page still gets past 1", () => {
    expect(heightsIntoViewport({ top: 400, height: 400 }, 1000)).toBeCloseTo(1.5);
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
    expect(snapToStep(0, 4)).toBe(0);
  });

  it("names the step a model is on", () => {
    expect(stepAt(0.01, 4)).toBe(0);
    expect(stepAt(0.49, 4)).toBe(1);
    expect(stepAt(1, 4)).toBe(3);
  });

  it("holds a snapped model at the end of the step that is lit", () => {
    for (const stepCount of [3, 4, 5]) {
      for (let morph = 0; morph <= 1; morph += 0.01) {
        expect(snapToStep(morph, stepCount)).toBeCloseTo((stepAt(morph, stepCount) + 1) / stepCount);
        expect(snapToStep(morph, stepCount)).toBeGreaterThanOrEqual(morph - 1e-9);
      }
    }
  });
});
