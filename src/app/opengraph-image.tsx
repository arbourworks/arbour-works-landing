import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { MARK_PATH, MARK_UNITS } from "@/content/mark";
import { SITE } from "@/content/site";

export const alt = `${SITE.name}. ${SITE.descriptor}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#101010";
const LEMON = "#f4f000";
const MARGIN = 80;

/** The band of the mark shown along the bottom of the card: where its lower curve rises. */
const CURVE = { height: 260, fromTop: 52 };
const curveUnits = (CURVE.height / size.width) * MARK_UNITS;

/** The share card: the supplied logo on ink over a crop of the mark, as on the kit's social post. */
export default function OpenGraphImage() {
  // Read synchronously so the card is built once, with the rest of the static pages.
  const logo = readFileSync(join(process.cwd(), "src/assets/brand/arbour-works-reverse.svg"), "base64");

  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: INK, position: "relative" }}>
      <img
        src={`data:image/svg+xml;base64,${logo}`}
        alt=""
        width={490}
        height={70}
        style={{ position: "absolute", left: MARGIN, top: MARGIN }}
      />
      <svg
        viewBox={`0 ${CURVE.fromTop} ${MARK_UNITS} ${curveUnits}`}
        width={size.width}
        height={CURVE.height}
        style={{ position: "absolute", left: 0, bottom: 0 }}
      >
        <path d={MARK_PATH} fill={LEMON} />
      </svg>
    </div>,
    size,
  );
}
