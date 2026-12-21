import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkPost, newestFirst, type PostFacts, readingMinutes } from "./post";

const facts: PostFacts = {
  title: "Order entry automation",
  description:
    "How order entry automation reads purchase orders from emails and PDFs, matches them to your catalogue and drafts the order for a person to approve.",
  published: "2026-12-21",
};

describe("checkPost", () => {
  it("returns a post with every field right", () => {
    const post = { ...facts, updated: "2027-01-04", service: "orders" };
    expect(checkPost("orders.mdx", post)).toEqual(post);
  });

  it("accepts a post without the optional fields", () => {
    expect(checkPost("orders.mdx", facts)).toEqual(facts);
  });

  it("names the file and the field that is missing", () => {
    expect(() => checkPost("posts/orders.mdx", { ...facts, published: undefined })).toThrow(
      "posts/orders.mdx: post.published is missing. It should be a date written YYYY-MM-DD.",
    );
  });

  it("names a misspelt field", () => {
    expect(() => checkPost("posts/orders.mdx", { ...facts, updatd: "2027-01-04" })).toThrow(
      "posts/orders.mdx: post.updatd is not a field.",
    );
  });

  it("rejects empty text, a date that is not a real day, and a service that does not exist", () => {
    expect(() => checkPost("a.mdx", { ...facts, title: " " })).toThrow("post.title should be text.");
    expect(() => checkPost("a.mdx", { ...facts, published: "21/12/2026" })).toThrow("post.published should be");
    expect(() => checkPost("a.mdx", { ...facts, updated: "2027-02-30" })).toThrow("post.updated should be");
    expect(() => checkPost("a.mdx", { ...facts, service: "plumbing" })).toThrow(
      "post.service should be one of integration, quoting, portal, orders, brand, saas.",
    );
  });

  it("rejects an updated day on or before the published day", () => {
    expect(() => checkPost("a.mdx", { ...facts, updated: "2026-01-04" })).toThrow(
      "a.mdx: post.updated should be after post.published.",
    );
    expect(() => checkPost("a.mdx", { ...facts, updated: facts.published })).toThrow("post.updated should be after");
  });

  it("rejects a description search results would cut short or leave half empty", () => {
    expect(() => checkPost("a.mdx", { ...facts, description: "How it reads purchase orders." })).toThrow(
      "post.description should be 140 to 160 characters",
    );
    expect(() => checkPost("a.mdx", { ...facts, description: "x".repeat(161) })).toThrow("post.description should be");
  });

  it("asks for the export when the file has none", () => {
    expect(() => checkPost("posts/a.mdx", undefined)).toThrow("posts/a.mdx: start the file with export const post");
  });
});

describe("readingMinutes", () => {
  const words = (count: number) => "word ".repeat(count);

  it("reads 230 words a minute, rounded", () => {
    expect(readingMinutes(words(344))).toBe(1);
    expect(readingMinutes(words(345))).toBe(2);
  });

  it("counts the words of the post export too", () => {
    // The export has six words (export, const, post, title:, "a, b"), so with 339 more this is 345.
    expect(readingMinutes(`export const post = { title: "a b" };\n\n${words(339)}`)).toBe(2);
  });

  it("does not count markdown marks as words", () => {
    expect(readingMinutes(`## Heading\n\n- ${words(343)}\n\n---`)).toBe(1);
  });

  it("is at least one minute", () => {
    expect(readingMinutes(words(3))).toBe(1);
  });
});

describe("newestFirst", () => {
  const titles = (posts: PostFacts[]) => posts.sort(newestFirst).map((post) => post.title);

  it("puts the newest first, whatever their titles", () => {
    expect(titles([{ ...facts, title: "A" }, { ...facts, title: "B", published: "2027-01-04" }])).toEqual(["B", "A"]);
  });

  it("puts same-day posts in the order of their services, whatever their titles", () => {
    const posts: PostFacts[] = [
      { ...facts, title: "A", service: "saas" },
      { ...facts, title: "B", service: "orders" },
      { ...facts, title: "C", service: "integration" },
    ];
    expect(titles(posts)).toEqual(["C", "B", "A"]);
  });

  it("puts same-day posts with no service after the rest, in title order", () => {
    const posts: PostFacts[] = [
      { ...facts, title: "B" },
      { ...facts, title: "A" },
      { ...facts, title: "C", service: "saas" },
    ];
    expect(titles(posts)).toEqual(["C", "A", "B"]);
  });
});

describe("the posts", () => {
  const folder = join(process.cwd(), "src/content/blog");

  it("leave the h1 to the post's title, so no line starts with a single #", () => {
    for (const file of readdirSync(folder).filter((name) => name.endsWith(".mdx"))) {
      expect(readFileSync(join(folder, file), "utf8"), file).not.toMatch(/^# /m);
    }
  });
});
