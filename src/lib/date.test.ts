import { describe, expect, it } from "vitest";
import { longDate } from "./date";

describe("longDate", () => {
  it("writes the day in Australian long form", () => {
    expect(longDate("2026-12-21")).toBe("21 December 2026");
  });
});
