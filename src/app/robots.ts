import type { MetadataRoute } from "next";
import { SITE } from "@/content/site";

/**
 * Every crawler is welcome: search engines, AI search (OAI-SearchBot,
 * Claude-SearchBot, PerplexityBot) and AI training (GPTBot, ClaudeBot,
 * Google-Extended, CCBot). A small studio gains from being known to every
 * system that answers "who builds this in Melbourne". The terms of use say the
 * same. A bot named here would ignore the * group, so none is named.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE.url}/sitemap.xml` };
}
