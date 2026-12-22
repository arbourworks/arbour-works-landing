import Link from "next/link";
import { ROUTE, SITE } from "@/content/site";
import { Arrow } from "../Arrow";
import { Plate } from "../Plate";

/** The short version of who the studio is, for the home page. The About page has the rest. */
export function Studio() {
  return (
    <section className="page-grid mt-24 items-center md:mt-40">
      <div className="col-span-full md:col-span-6">
        <h2 className="text-section">The right engineer for the job</h2>
        <p className="mt-6 text-intro">Every engineer at {SITE.name} has deep experience in their field.</p>
        <p className="mt-6 max-w-[60ch] text-muted">{SITE.engineers}</p>
        <Link href={ROUTE.about} className="link-arrow mt-8 inline-flex items-center gap-1 text-label underline">
          About the studio <Arrow />
        </Link>
      </div>
      <Plate scene="studio" className="col-span-full mt-10 text-ink md:col-span-6 md:mt-0" />
    </section>
  );
}
