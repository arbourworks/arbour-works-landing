import { SITE } from "@/content/site";
import { YCombinator } from "./YCombinator";

/** Who the engineers are. Said the same way wherever it is said. */
export function Engineers() {
  return (
    <>
      Every engineer at {SITE.name} built product at a <YCombinator /> startup in Silicon Valley before building it
      here.
    </>
  );
}

/** What the studio is and who it works with, in the brand guide's words. */
export function Independent() {
  return (
    <>
      We’re an independent design and software studio in Melbourne. We work with businesses and agencies, from the
      first sketch to launch.
    </>
  );
}
