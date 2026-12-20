import Link from "next/link";
import { ROUTE } from "@/content/site";
import { Arrow } from "../Arrow";
import { Plate } from "../Plate";
import { Engineers, Independent } from "../StudioFacts";

/** The short version of who the studio is, for the home page. The About page has the rest. */
export function Studio() {
  return (
    <section className="page-grid mt-24 items-center md:mt-40">
      <div className="col-span-full md:col-span-6">
        <h2 className="text-section">Built by engineers from YC startups</h2>
        <p className="mt-6 text-intro">
          <Engineers />
        </p>
        <p className="mt-6 max-w-[60ch] text-muted">
          <Independent />
        </p>
        <Link href={ROUTE.about} className="link-arrow mt-8 inline-flex items-center gap-1 text-label underline">
          About the studio <Arrow />
        </Link>
      </div>
      <Plate scene="studio" surface="page" className="col-span-full mt-10 text-ink md:col-span-6 md:mt-0" />
    </section>
  );
}
