import { describe, expect, it } from "vitest";
import { META } from "@/content/meta";
import { SERVICES } from "@/content/services";
import { isSearchDescription, postTitle } from "./metadata";
import { STUDIO_GRAPH } from "./schema";

describe("page titles and descriptions", () => {
  const pages = Object.entries(META).filter(([page]) => page !== "notFound");

  it("fit a search result: a title of 60 characters at most, a description of 140 to 160", () => {
    for (const [page, meta] of pages) {
      if ("title" in meta) expect(`${meta.title} / Arbour Works`.length, page).toBeLessThanOrEqual(60);
      expect(isSearchDescription(meta.description), page).toBe(true);
    }
  });
});

describe("postTitle", () => {
  it("adds the studio's name only when the title still fits in 60 characters", () => {
    expect(postTitle("Order entry automation")).toBe("Order entry automation");
    const long = "Order entry automation: how it works and when to skip it";
    expect(postTitle(long)).toEqual({ absolute: long });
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
