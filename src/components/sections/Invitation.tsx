import Link from "next/link";
import { INVITATION, ROUTE } from "@/content/site";
import { Arrow } from "../Arrow";
import { Plate } from "../Plate";

/** The one invitation, on the ink band every page ends with. */
export function Invitation() {
  return (
    <section className="on-ink mt-24 border-b border-ivory/20 py-20 md:mt-40 md:py-28">
      <div className="page-grid items-center gap-y-12">
        <div className="col-span-full md:col-span-6">
          <h2 className="text-section">Have a project in mind?</h2>
          <p className="mt-6 max-w-[30ch] text-intro text-ivory/80">
            Tell us which bit of the job is slowing the team down. A few questions, then pick a time to talk.
          </p>
          <Link href={ROUTE.contact} className="action link-arrow mt-10">
            {INVITATION} <Arrow />
          </Link>
        </div>
        <Plate scene="invitation" surface="page" className="col-span-full text-lemon md:col-span-5 md:col-start-8" />
      </div>
    </section>
  );
}
