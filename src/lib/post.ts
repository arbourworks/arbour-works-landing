import { SERVICE_IDS, type ServiceId } from "@/content/services";
import { isSearchDescription } from "./metadata";

/** What each post's MDX file exports as `post`, above its text. */
export type PostFacts = {
  title: string;
  /** One or two sentences. The post's introduction, and its summary in search results and the feed. */
  description: string;
  /** The day it was first published, as YYYY-MM-DD. */
  published: string;
  /** The day it last changed in substance, as YYYY-MM-DD. A later day than `published`. */
  updated?: string;
  /** The service it explains. Its plate is drawn with the post. */
  service?: ServiceId;
};

const isText = (value: unknown) => typeof value === "string" && value.trim() !== "";

/** A real day written YYYY-MM-DD. Read in UTC, so 2026-02-30 does not roll over to March. */
const isDay = (value: unknown) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().startsWith(value);

const isService = (value: unknown) => SERVICE_IDS.some((id) => id === value);

const DAY = "a date written YYYY-MM-DD";

/** Each field of `post`, what it must be, and whether a post may leave it out. */
const FIELDS: Record<keyof PostFacts, { valid: (value: unknown) => boolean; want: string; optional?: true }> = {
  title: { valid: isText, want: "text" },
  description: {
    valid: (value) => typeof value === "string" && isSearchDescription(value),
    want: "140 to 160 characters, so search results show it whole",
  },
  published: { valid: isDay, want: DAY },
  updated: { valid: isDay, want: DAY, optional: true },
  service: { valid: isService, want: `one of ${SERVICE_IDS.join(", ")}`, optional: true },
};

/**
 * Checks the `post` export of the file at `path`, and returns it typed.
 * Throws an error naming the file and the field when a field is missing, wrong
 * or not one of the fields, so a mistake in a post fails the build.
 */
export function checkPost(path: string, post: unknown): PostFacts {
  function fail(problem: string): never {
    throw new Error(`${path}: ${problem}`);
  }

  if (typeof post !== "object" || post === null) fail("start the file with export const post = { … }.");
  const facts = post as Record<string, unknown>;

  for (const name of Object.keys(facts)) {
    if (!(name in FIELDS)) fail(`post.${name} is not a field. The fields are ${Object.keys(FIELDS).join(", ")}.`);
  }
  for (const [name, { valid, want, optional }] of Object.entries(FIELDS)) {
    const value = facts[name];
    if (value === undefined) {
      if (!optional) fail(`post.${name} is missing. It should be ${want}.`);
    } else if (!valid(value)) {
      fail(`post.${name} should be ${want}.`);
    }
  }
  const checked = facts as PostFacts;
  // Both are YYYY-MM-DD by now, so they compare as text.
  if (checked.updated !== undefined && checked.updated <= checked.published) {
    fail("post.updated should be after post.published.");
  }
  return checked;
}

/** A comfortable reading pace on a screen. */
const WORDS_A_MINUTE = 230;

/**
 * Minutes to read a post, from the words in its MDX source. A word is anything
 * between spaces with a letter or digit in it, so markdown marks such as # and
 * - are not counted.
 */
export function readingMinutes(source: string) {
  const words = source.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  return Math.max(1, Math.round(words / WORDS_A_MINUTE));
}

/** Where a post's service comes among the services. A post with no service comes after them all. */
const serviceOrder = (post: PostFacts) => (post.service ? SERVICE_IDS.indexOf(post.service) : SERVICE_IDS.length);

/**
 * Newest first. Posts published on the same day follow the order of their
 * services, then their titles, so the order never depends on the file system.
 */
export const newestFirst = (a: PostFacts, b: PostFacts) =>
  b.published.localeCompare(a.published) || serviceOrder(a) - serviceOrder(b) || a.title.localeCompare(b.title);
