import type { Metadata } from "next";
import { BLOG, ROUTE, SITE } from "@/content/site";

/** A path on the site as a full address, for structured data, feeds and the sitemap. */
export const absolute = (path: string) => new URL(path, SITE.url).href;

/** The blog's feed, which every page links to. */
const FEED = { "application/rss+xml": [{ url: ROUTE.feed, title: BLOG.name }] };

/**
 * A page's title, search description and canonical address. A page's
 * `alternates` replaces the layout's whole, so the feed link comes with it.
 */
export function pageMetadata({ title, description, path }: { title?: Metadata["title"]; description: string; path: string }) {
  return { ...(title ? { title } : {}), description, alternates: { canonical: path, types: FEED } } satisfies Metadata;
}

/** The site's name and locale in Open Graph. A page that sets its own Open Graph replaces the layout's whole, so it spreads these in. */
export const SITE_OPEN_GRAPH = { siteName: SITE.name, locale: SITE.language.replace("-", "_") };

/** How the layout writes a page's title, with the studio's name last. */
export const TITLE_TEMPLATE = `%s / ${SITE.name}`;

/** Search results show about 60 characters of a title. A post's title goes through the template only if it then fits. */
export const postTitle = (title: string): Metadata["title"] =>
  TITLE_TEMPLATE.replace("%s", title).length <= 60 ? title : { absolute: title };

/** Search results show about 160 characters of a description. From 140 to 160 uses that room without being cut short. */
export const isSearchDescription = (text: string) => text.length >= 140 && text.length <= 160;
