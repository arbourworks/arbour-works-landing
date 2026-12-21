import type { ComponentProps } from "react";
import { PLATE_TRACK } from "@/three/surface";

/**
 * The element a pinned plate travels down. While the track is taller than the
 * plate inside it, the plate's model plays by how far down the track the plate
 * has travelled: unplayed at the top, finished at the bottom. Space around the
 * plate goes on the track, so the two are the same height when the plate is
 * not pinned.
 */
export function PlateTrack(props: ComponentProps<"div">) {
  return <div {...{ [PLATE_TRACK]: "" }} {...props} />;
}
