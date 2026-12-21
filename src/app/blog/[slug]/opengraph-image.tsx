import { notFound } from "next/navigation";
import { SITE } from "@/content/site";
import { findPost, postParams } from "@/lib/blog";
import { shareCard } from "@/lib/shareCard";

export { contentType, size } from "@/lib/shareCard";
export const alt = `Title card for an ${SITE.name} blog post`;
export const generateStaticParams = postParams;

/** A post's share card, carrying its title. */
export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const post = findPost((await params).slug) ?? notFound();
  return shareCard(post.title);
}
