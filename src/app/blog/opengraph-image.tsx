import { BLOG } from "@/content/site";
import { shareCard } from "@/lib/shareCard";

export { contentType, size } from "@/lib/shareCard";
export const alt = `Notes from the studio, the ${BLOG.name}`;

/** The blog's share card. */
export default function OpenGraphImage() {
  return shareCard("Notes from the studio");
}
