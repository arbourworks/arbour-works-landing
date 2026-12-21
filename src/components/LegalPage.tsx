import type { MDXContent } from "mdx/types";
import { longDate } from "@/lib/date";
import { Invitation } from "./sections/Invitation";

type Props = { page: { title: string; updated: string }; Content: MDXContent };

/** A legal page: its title, when it last changed, its text, then the invitation every page ends with. */
export function LegalPage({ page, Content }: Props) {
  return (
    <>
      <article className="page-grid pt-12 md:pt-16">
        <div className="reading-column">
          <h1 className="text-section">{page.title}</h1>
          <p className="mt-6 text-muted">
            Last updated <time dateTime={page.updated}>{longDate(page.updated)}</time>
          </p>
          <div className="mt-12 md:mt-16">
            <Content />
          </div>
        </div>
      </article>
      <Invitation />
    </>
  );
}
