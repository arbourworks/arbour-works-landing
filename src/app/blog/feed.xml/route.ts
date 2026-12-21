import { BLOG, ROUTE, SITE } from "@/content/site";
import { POSTS } from "@/lib/blog";
import { absolute } from "@/lib/metadata";

/** Text made safe to sit inside an XML element. */
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A YYYY-MM-DD day in the RFC 822 form RSS asks for. */
const rssDate = (day: string) => new Date(day).toUTCString();

/** Every post as an RSS 2.0 feed, newest first. Built once, at build. */
export function GET() {
  const items = POSTS.map(
    (post) => `
    <item>
      <title>${escape(post.title)}</title>
      <link>${absolute(post.path)}</link>
      <guid isPermaLink="true">${absolute(post.path)}</guid>
      <description>${escape(post.description)}</description>
      <pubDate>${rssDate(post.published)}</pubDate>
    </item>`,
  ).join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(BLOG.name)}</title>
    <link>${absolute(ROUTE.blog)}</link>
    <description>${escape(BLOG.description)}</description>
    <language>${SITE.language}</language>
    <atom:link href="${absolute(ROUTE.feed)}" rel="self" type="application/rss+xml" />${items}
  </channel>
</rss>
`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
