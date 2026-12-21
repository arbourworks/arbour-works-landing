import type { MetadataRoute } from "next";
import { page as privacy } from "@/content/legal/privacy.mdx";
import { page as terms } from "@/content/legal/terms.mdx";
import { ROUTE } from "@/content/site";
import { POSTS } from "@/lib/blog";
import { absolute } from "@/lib/metadata";

/**
 * Every public page. A page has a lastModified only where its content records
 * when it changed. Search engines trust the date only while it is accurate, so
 * the build time is never used.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = POSTS.map((post) => ({ url: absolute(post.path), lastModified: post.updated ?? post.published }));
  const newest = posts.map(({ lastModified }) => lastModified).sort().at(-1);
  return [
    { url: absolute(ROUTE.home) },
    { url: absolute(ROUTE.about) },
    { url: absolute(ROUTE.contact) },
    { url: absolute(ROUTE.blog), lastModified: newest },
    ...posts,
    { url: absolute(ROUTE.privacy), lastModified: privacy.updated },
    { url: absolute(ROUTE.terms), lastModified: terms.updated },
  ];
}
