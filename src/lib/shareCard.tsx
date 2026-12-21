import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { MARK_PATH, MARK_UNITS } from "@/content/mark";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#101010";
const IVORY = "#f8f5ef";
const LEMON = "#f4f000";
const MARGIN = 80;

/** The band of the mark along the bottom of the card, where its lower curve rises. */
const CURVE = { height: 260, fromTop: 52 };
const units = (px: number) => (px / size.width) * MARK_UNITS;
/** A card with a title keeps only the band's lowest 150 px, so the curve never meets the text. */
const TITLED_BAND = 150;

// Read synchronously so each card is built once, with the rest of the static pages.
const LOGO = readFileSync(join(process.cwd(), "src/assets/brand/arbour-works-reverse.svg"), "base64");

/**
 * The share card, as on the kit's social post: the supplied logo on ink over a
 * crop of the mark, and the page's title when it has one. Text is set in
 * Geist Regular, the font ImageResponse uses by default.
 */
export function shareCard(title?: string) {
  const band = title ? TITLED_BAND : CURVE.height;
  const bandBottom = CURVE.fromTop + units(CURVE.height);

  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: INK, position: "relative" }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse draws plain elements, not next/image. */}
      <img
        src={`data:image/svg+xml;base64,${LOGO}`}
        alt=""
        width={490}
        height={70}
        style={{ position: "absolute", left: MARGIN, top: MARGIN }}
      />
      {title && (
        // Regular weight with the section role's tracking, at a size that still reads as a thumbnail.
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: MARGIN,
            top: 200,
            width: size.width - 2 * MARGIN,
            color: IVORY,
            fontSize: 60,
            lineHeight: 1.1,
            letterSpacing: "-0.04em",
          }}
        >
          {title}
        </div>
      )}
      <svg
        viewBox={`0 ${bandBottom - units(band)} ${MARK_UNITS} ${units(band)}`}
        width={size.width}
        height={band}
        style={{ position: "absolute", left: 0, bottom: 0 }}
      >
        <path d={MARK_PATH} fill={LEMON} />
      </svg>
    </div>,
    size,
  );
}
