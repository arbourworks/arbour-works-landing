import type { MetadataRoute } from "next";
import { META } from "@/content/meta";
import { ROUTE } from "@/content/site";
import { POSTS } from "@/lib/blog";
import { absolute } from "@/lib/metadata";

/**
 * Every public page: each page META gives an address, in its order, with the
 * posts after the blog. A page has a lastModified only where its content
 * records when it changed. Search engines trust the date only while it is
 * accurate, so the build time is never used.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = POSTS.map((post) => ({ url: absolute(post.path), lastModified: post.modified }));
  const newest = posts.map(({ lastModified }) => lastModified).sort().at(-1);
  return Object.values(META).flatMap((page) => {
    if (!("path" in page)) return [];
    const entry = { url: absolute(page.path), lastModified: "updated" in page ? page.updated : undefined };
    // The blog changed when its newest post did.
    return page.path === ROUTE.blog ? [{ ...entry, lastModified: newest }, ...posts] : [entry];
  });
}
