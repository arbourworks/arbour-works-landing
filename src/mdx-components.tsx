import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/**
 * Markdown in the design system, for the posts and legal pages under
 * src/content. The wrapper holds one reading measure and the body type. Each
 * block spaces itself from the one before, with more room above a heading
 * than below it.
 */

/** A link to a page on this site goes through next/link. Anything else is a plain link. */
function Anchor({ href = "", ...props }: ComponentProps<"a">) {
  return href.startsWith("/") ? (
    <Link href={href} className="underline" {...props} />
  ) : (
    <a href={href} className="underline" {...props} />
  );
}

const components = {
  wrapper: ({ children }: { children: ReactNode }) => <div className="max-w-[68ch] text-body">{children}</div>,
  h2: (props: ComponentProps<"h2">) => <h2 className="mt-16 text-title first:mt-0" {...props} />,
  h3: (props: ComponentProps<"h3">) => <h3 className="mt-10 text-intro first:mt-0" {...props} />,
  p: (props: ComponentProps<"p">) => <p className="mt-6 first:mt-0" {...props} />,
  a: Anchor,
  strong: (props: ComponentProps<"strong">) => <strong className="font-medium" {...props} />,
  ul: (props: ComponentProps<"ul">) => <ul className="mt-6 list-[square] pl-6 marker:text-muted first:mt-0" {...props} />,
  ol: (props: ComponentProps<"ol">) => <ol className="mt-6 list-decimal pl-6 marker:text-muted first:mt-0" {...props} />,
  li: (props: ComponentProps<"li">) => <li className="mt-2 pl-1 first:mt-0" {...props} />,
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote className="mt-10 border-t border-line pt-6 text-intro first:mt-0" {...props} />
  ),
  hr: () => <hr className="my-12 border-line" />,
  // A wide table scrolls inside the measure rather than widening the page.
  table: (props: ComponentProps<"table">) => (
    <div className="mt-6 overflow-x-auto first:mt-0">
      <table className="w-full border-collapse text-left" {...props} />
    </div>
  ),
  th: (props: ComponentProps<"th">) => <th className="border-b border-ink py-3 pr-6 align-bottom text-label" {...props} />,
  td: (props: ComponentProps<"td">) => <td className="border-b border-line py-3 pr-6 align-top" {...props} />,
} satisfies MDXComponents;

export function useMDXComponents(): MDXComponents {
  return components;
}
