import type { Post } from "@/lib/blog";
import { longDate } from "@/lib/date";

type Props = { post: Post; author?: string; className?: string };

/**
 * When a post was published, when it last changed and how long it takes to
 * read, in muted label type. Given an `author`, it opens with who wrote it.
 */
export function Byline({ post, author, className = "" }: Props) {
  return (
    <p className={`flex flex-wrap gap-x-(--aw-gap) gap-y-1 text-label text-muted ${className}`}>
      {author && <span>By {author}</span>}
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
