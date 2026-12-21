import { readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { SURFACE } from "./surface";

it("has a still for every scene before WebGL starts", () => {
  const stills = readdirSync("public/scenes");
  for (const scene of Object.keys(SURFACE)) {
    expect(stills).toContain(`${scene}.webp`);
  }
});
