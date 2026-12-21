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
    expect(() => checkPost("orders.mdx", { ...facts, published: undefined })).toThrow(
      "src/content/blog/orders.mdx: post.published is missing. It should be a date written YYYY-MM-DD.",
    );
  });

  it("names a misspelt field", () => {
    expect(() => checkPost("orders.mdx", { ...facts, updatd: "2027-01-04" })).toThrow(
      "src/content/blog/orders.mdx: post.updatd is not a field.",
    );
  });

  it("rejects empty text, a date that is not a real day, and a service that does not exist", () => {
    expect(() => checkPost("a.mdx", { ...facts, title: " " })).toThrow("post.title should be text.");
    expect(() => checkPost("a.mdx", { ...facts, published: "21/12/2026" })).toThrow("post.published should be");
    expect(() => checkPost("a.mdx", { ...facts, updated: "2026-02-30" })).toThrow("post.updated should be");
    expect(() => checkPost("a.mdx", { ...facts, service: "plumbing" })).toThrow(
      "post.service should be one of integration, quoting, portal, orders, brand, saas.",
    );
  });

  it("rejects a description search results would cut short or leave half empty", () => {
    expect(() => checkPost("a.mdx", { ...facts, description: "How it reads purchase orders." })).toThrow(
      "post.description should be 140 to 160 characters",
    );
    expect(() => checkPost("a.mdx", { ...facts, description: "x".repeat(161) })).toThrow("post.description should be");
  });

  it("asks for the export when the file has none", () => {
    expect(() => checkPost("a.mdx", undefined)).toThrow("src/content/blog/a.mdx: start the file with export const post");
  });
});

describe("readingMinutes", () => {
  const source = (words: number) => `export const post = {\n  title: "A long title of many words",\n};\n\n${"word ".repeat(words)}`;

  it("counts the words after the post export at 230 a minute", () => {
    expect(readingMinutes(source(230 * 6))).toBe(6);
    expect(readingMinutes(source(230 * 6 + 100))).toBe(6);
    expect(readingMinutes(source(230 * 6 + 120))).toBe(7);
  });

  it("does not count markdown marks as words", () => {
    expect(readingMinutes(`export const post = {};\n\n## Heading\n\n- ${"word ".repeat(460)}\n\n---`)).toBe(2);
  });

  it("is at least one minute", () => {
    expect(readingMinutes(source(3))).toBe(1);
  });
});

describe("newestFirst", () => {
  it("puts the newest first, and same-day posts in title order", () => {
    const posts = [
      { ...facts, title: "B", published: "2026-12-21" },
      { ...facts, title: "C", published: "2027-01-04" },
      { ...facts, title: "A", published: "2026-12-21" },
    ];
    expect(posts.sort(newestFirst).map((post) => post.title)).toEqual(["C", "A", "B"]);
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
