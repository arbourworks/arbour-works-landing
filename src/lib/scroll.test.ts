import { describe, expect, it } from "vitest";
import { benchPosition, morphOf, progressPastLine, progressThroughViewport, snapToStep, stepAt } from "./scroll";

const VIEWPORT = 1000;

describe("progressPastLine", () => {
  it("is 0 until the top of the box reaches the read line", () => {
    expect(progressPastLine({ top: 900, height: 800 }, VIEWPORT)).toBe(0);
    expect(progressPastLine({ top: 660, height: 800 }, VIEWPORT)).toBe(0);
  });

  it("reaches 1 when the bottom of the box reaches the read line", () => {
    expect(progressPastLine({ top: 260, height: 800 }, VIEWPORT)).toBeCloseTo(0.5);
    expect(progressPastLine({ top: -140, height: 800 }, VIEWPORT)).toBe(1);
  });
});

describe("progressThroughViewport", () => {
  it("runs from entering the bottom to leaving the top", () => {
    expect(progressThroughViewport({ top: 1000, height: 500 }, VIEWPORT)).toBe(0);
    expect(progressThroughViewport({ top: 250, height: 500 }, VIEWPORT)).toBeCloseTo(0.5);
    expect(progressThroughViewport({ top: -500, height: 500 }, VIEWPORT)).toBe(1);
  });
});

describe("the bench", () => {
  it("rests on a model while that model plays, then moves to the next", () => {
    expect(benchPosition(0, 6)).toBe(0);
    expect(benchPosition(2.5, 6)).toBe(2);
    expect(benchPosition(2.93, 6)).toBeGreaterThan(2);
    expect(benchPosition(2.93, 6)).toBeLessThan(3);
    expect(benchPosition(3, 6)).toBe(3);
  });

  it("stops at the last model", () => {
    expect(benchPosition(5.99, 6)).toBe(5);
    expect(benchPosition(6, 6)).toBe(5);
  });

  it("has finished playing a model before it moves on", () => {
    expect(morphOf(0.86)).toBe(1);
    expect(benchPosition(0.86, 6)).toBe(0);
  });
});

describe("steps", () => {
  it("names the step a model is on", () => {
    expect(stepAt(0, 4)).toBe(0);
    expect(stepAt(0.49, 4)).toBe(1);
    expect(stepAt(1, 4)).toBe(3);
  });

  it("snaps to whole steps when motion is reduced", () => {
    expect(snapToStep(0.1, 4)).toBe(0);
    expect(snapToStep(0.4, 4)).toBe(0.5);
    expect(snapToStep(0.95, 4)).toBe(1);
  });
});
