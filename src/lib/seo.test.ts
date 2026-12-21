import { describe, expect, it, vi } from "vitest";
import sitemap from "@/app/sitemap";
import { META } from "@/content/meta";
import { SERVICES } from "@/content/services";
import { absolute, isSearchDescription, postTitle } from "./metadata";
import { STUDIO_GRAPH } from "./schema";

// The real posts are MDX files, which only the build can read. Three stand in for them.
vi.mock("./blog", () => ({
  POSTS: [
    // Newest published first. The middle one changed last, so the blog's date is neither the first's nor the last's.
    { path: "/blog/newer", modified: "2026-12-21" },
    { path: "/blog/older", modified: "2027-02-03" },
    { path: "/blog/oldest", modified: "2026-11-30" },
  ],
}));

describe("page titles and descriptions", () => {
  const pages = Object.entries(META).filter(([page]) => page !== "notFound");

  it("fit a search result whole, the studio's name and all", () => {
    for (const [page, meta] of pages) {
      if ("title" in meta) expect(postTitle(meta.title), page).toBe(meta.title);
      expect(isSearchDescription(meta.description), page).toBe(true);
    }
  });
});

describe("isSearchDescription", () => {
  it("takes 140 to 160 characters", () => {
    expect(isSearchDescription("x".repeat(139))).toBe(false);
    expect(isSearchDescription("x".repeat(140))).toBe(true);
    expect(isSearchDescription("x".repeat(160))).toBe(true);
    expect(isSearchDescription("x".repeat(161))).toBe(false);
  });
});

describe("postTitle", () => {
  it("adds the studio's name only when the title still fits in 60 characters", () => {
    expect(postTitle("Order entry automation")).toBe("Order entry automation");
    const long = "Order entry automation: how it works and when to skip it";
    expect(postTitle(long)).toEqual({ absolute: long });
  });

  it("keeps the studio's name at exactly 60 characters and drops it at 61", () => {
    // " / Arbour Works" is 15 characters.
    expect(postTitle("x".repeat(45))).toBe("x".repeat(45));
    expect(postTitle("x".repeat(46))).toEqual({ absolute: "x".repeat(46) });
  });
});

describe("the sitemap", () => {
  it("lists every page that has an address, the posts after the blog, and dates only what records a date", () => {
    const page = (path: string, lastModified?: string) => ({ url: absolute(path), lastModified });
    expect(sitemap()).toEqual([
      page("/"),
      page("/about"),
      page("/contact"),
      page("/blog", "2027-02-03"),
      page("/blog/newer", "2026-12-21"),
      page("/blog/older", "2027-02-03"),
      page("/blog/oldest", "2026-11-30"),
      page("/privacy", META.privacy.updated),
      page("/terms", META.terms.updated),
    ]);
  });
});

describe("the studio's structured data", () => {
  const json = JSON.stringify(STUDIO_GRAPH);

  it("has no empty text", () => {
    expect(json).not.toContain('""');
  });

  it("offers every service once", () => {
    for (const { id } of SERVICES) expect(json.split(`#service-${id}"`).length - 1, id).toBe(1);
  });
});
