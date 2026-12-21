import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // Behind UTC, so a date read in local time lands on the day before and a test catches it.
  test: { env: { TZ: "America/Los_Angeles" } },
});
