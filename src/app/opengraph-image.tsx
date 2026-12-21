import { SITE } from "@/content/site";
import { shareCard } from "@/lib/shareCard";

export { contentType, size } from "@/lib/shareCard";
export const alt = `${SITE.name}. ${SITE.descriptor}.`;

/** The site's share card, for every page without one of its own. */
export default function OpenGraphImage() {
  return shareCard();
}
