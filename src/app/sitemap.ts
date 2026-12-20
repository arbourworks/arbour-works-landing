import type { MetadataRoute } from "next";
import { ROUTE, SITE } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [ROUTE.home, ROUTE.about, ROUTE.contact].map((path) => ({ url: new URL(path, SITE.url).href }));
}
