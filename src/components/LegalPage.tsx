import type { MDXContent } from "mdx/types";
import { longDate } from "@/lib/date";
import { Invitation } from "./sections/Invitation";

/** What each legal page's MDX file exports as `page`, beside its text. */
export type LegalPageFacts = {
  title: string;
  description: string;
  /** The day the text last changed, as YYYY-MM-DD. */
  updated: string;
};

/** A legal page: its title, when it last changed, its text, then the invitation every page ends with. */
export function LegalPage({ page, Content }: { page: LegalPageFacts; Content: MDXContent }) {
  return (
    <>
      <article className="page-grid pt-12 md:pt-16">
        <div className="col-span-full md:col-span-8">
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
