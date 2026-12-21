import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { COLOUR } from "./colours";

it("matches the colour tokens in globals.css", () => {
  const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
  for (const [name, value] of Object.entries(COLOUR)) {
    expect(css.match(new RegExp(`--color-${name}:\\s*([^;]+);`))?.[1], name).toBe(value);
  }
});
