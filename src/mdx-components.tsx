import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/**
 * Markdown in the design system, for the posts and legal pages under
 * src/content. The wrapper sets the body type. Each block spaces itself from
 * the one before, with more room above a heading than below it.
 */

/**
 * The reading measure: about 70 characters of body type a line. Every text
 * block is held to it, and a table keeps the width of the column. It is in
 * rem, not ch, so headings and quotes, which are set larger, end at the same
 * edge as the paragraphs.
 */
const MEASURE = "max-w-[36rem]";

/** What a bulleted and a numbered list share. */
const LIST = `mt-6 pl-6 marker:text-muted first:mt-0 ${MEASURE}`;

/**
 * What a table's header and body cells share. With a minimum width, three
 * columns scroll sideways on a phone and no cell is squeezed into a dozen
 * lines. Three still fit the narrowest column a post has beside its plate.
 */
const CELL = "min-w-[14ch] border-b py-3 pr-6";

/** A link to a page on this site goes through next/link. Anything else is a plain link. */
function Anchor({ href = "", ...props }: ComponentProps<"a">) {
  return href.startsWith("/") ? (
    <Link href={href} className="underline" {...props} />
  ) : (
    <a href={href} className="underline" {...props} />
  );
}

const components = {
  wrapper: ({ children }: { children: ReactNode }) => <div className="text-body">{children}</div>,
  h2: (props: ComponentProps<"h2">) => <h2 className={`mt-16 text-title first:mt-0 ${MEASURE}`} {...props} />,
  h3: (props: ComponentProps<"h3">) => <h3 className={`mt-10 text-intro first:mt-0 ${MEASURE}`} {...props} />,
  p: (props: ComponentProps<"p">) => <p className={`mt-6 first:mt-0 ${MEASURE}`} {...props} />,
  a: Anchor,
  strong: (props: ComponentProps<"strong">) => <strong className="font-medium" {...props} />,
  ul: (props: ComponentProps<"ul">) => <ul className={`list-[square] ${LIST}`} {...props} />,
  ol: (props: ComponentProps<"ol">) => <ol className={`list-decimal ${LIST}`} {...props} />,
  li: (props: ComponentProps<"li">) => <li className="mt-2 pl-1 first:mt-0" {...props} />,
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote className={`mt-10 border-t border-line pt-6 text-intro first:mt-0 ${MEASURE}`} {...props} />
  ),
  hr: () => <hr className={`my-12 border-line ${MEASURE}`} />,
  // A wide table scrolls sideways in a region the keyboard can reach and scroll. On a phone the region runs to the
  // right edge of the screen, so the column it cuts off shows there is more, and its padding brings the end of the
  // table back to the page's margin.
  table: (props: ComponentProps<"table">) => (
    <div
      role="region"
      aria-label="Table"
      tabIndex={0}
      className="-mr-(--aw-margin) mt-6 overflow-x-auto pr-(--aw-margin) first:mt-0 md:mr-0 md:pr-0"
    >
      <table className="w-full border-collapse text-left" {...props} />
    </div>
  ),
  th: (props: ComponentProps<"th">) => <th className={`${CELL} border-ink align-bottom text-label`} {...props} />,
  td: (props: ComponentProps<"td">) => <td className={`${CELL} border-line align-top`} {...props} />,
} satisfies MDXComponents;

export function useMDXComponents(): MDXComponents {
  return components;
}
