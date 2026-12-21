import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { MDXContent } from "mdx/types";
import { type Service, SERVICES } from "@/content/services";
import { ROUTE } from "@/content/site";
import { checkPost, newestFirst, type PostFacts, readingMinutes } from "./post";

/**
 * The blog, read from src/content/blog on the server. Each .mdx file there is
 * one post, and its file name is the post's address. The folder is read once,
 * at build, and every post is checked then, so a mistake fails the build.
 */

export type Post = Omit<PostFacts, "service"> & {
  /** The service it explains, if it names one. */
  service?: Service;
  /** The day it last changed: its `updated` day, or else its `published` day. */
  modified: string;
  slug: string;
  path: string;
  minutes: number;
  Content: MDXContent;
};

/** The posts' folder from the project's root, as a mistake in a post names it. */
const POSTS_FOLDER = "src/content/blog";
const FOLDER = join(process.cwd(), POSTS_FOLDER);

async function load(file: string) {
  const slug = file.replace(/\.mdx$/, "");
  const { post, default: Content }: { post: unknown; default: MDXContent } = await import(
    `@/content/blog/${slug}.mdx`
  );
  const facts = checkPost(join(POSTS_FOLDER, file), post);
  return {
    ...facts,
    modified: facts.updated ?? facts.published,
    slug,
    path: `${ROUTE.blog}/${slug}`,
    minutes: readingMinutes(readFileSync(join(FOLDER, file), "utf8")),
    Content,
  };
}

/** Every post, newest first. They are put in order by their facts, then each post's service is looked up once. */
export const POSTS: readonly Post[] = (
  await Promise.all(
    readdirSync(FOLDER)
      .filter((file) => file.endsWith(".mdx"))
      .map(load),
  )
)
  .sort(newestFirst)
  .map((post) => ({ ...post, service: SERVICES.find(({ id }) => id === post.service) }));

export const findPost = (slug: string) => POSTS.find((post) => post.slug === slug);

/** Every post's address, for the routes under /blog/[slug] to prerender. */
export const postParams = () => POSTS.map(({ slug }) => ({ slug }));

/** The three posts listed after this one, carrying on from the top, so each post links to three others. */
export function otherPosts(post: Post) {
  const index = POSTS.indexOf(post);
  return [...POSTS.slice(index + 1), ...POSTS.slice(0, index)].slice(0, 3);
}
