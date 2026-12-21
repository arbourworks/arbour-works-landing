import { BLOG } from "@/content/site";
import type { Post } from "@/lib/blog";
import { longDate } from "@/lib/date";

/** Who wrote a post, when, when it last changed, and how long it takes to read, in muted label type. */
export function Byline({ post, className = "" }: { post: Post; className?: string }) {
  return (
    <p className={`flex flex-wrap gap-x-(--aw-gap) gap-y-1 text-label text-muted ${className}`}>
      <span>By {BLOG.author}</span>
      <time dateTime={post.published}>{longDate(post.published)}</time>
      {post.updated && (
        <span>
          Updated <time dateTime={post.updated}>{longDate(post.updated)}</time>
        </span>
      )}
      <span>{post.minutes} min read</span>
    </p>
  );
}
