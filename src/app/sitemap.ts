import type { MetadataRoute } from "next";
import { META } from "@/content/meta";
import { ROUTE } from "@/content/site";
import { POSTS } from "@/lib/blog";
import { absolute } from "@/lib/metadata";

/**
 * Every public page. A page has a lastModified only where its content records
 * when it changed. Search engines trust the date only while it is accurate, so
 * the build time is never used.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = POSTS.map((post) => ({ url: absolute(post.path), lastModified: post.modified }));
  const newest = posts.map(({ lastModified }) => lastModified).sort().at(-1);
  return [
    { url: absolute(ROUTE.home) },
    { url: absolute(ROUTE.about) },
    { url: absolute(ROUTE.contact) },
    { url: absolute(ROUTE.blog), lastModified: newest },
    ...posts,
    { url: absolute(ROUTE.privacy), lastModified: META.privacy.updated },
    { url: absolute(ROUTE.terms), lastModified: META.terms.updated },
  ];
}
