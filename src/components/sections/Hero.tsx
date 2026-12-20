import Link from "next/link";
import { INVITATION, ROUTE, SITE } from "@/content/site";
import { Arrow } from "../Arrow";
import { Plate } from "../Plate";

export function Hero() {
  return (
    <section className="page-grid pt-12 md:pt-16">
      <h1 className="col-span-full text-display md:col-span-8">
        Which bit of the job still involves copying and pasting?
      </h1>
      <div className="col-span-full mt-8 md:col-span-4 md:mt-0 md:self-end">
        <p className="text-intro md:text-body">
          We’ll start there. {SITE.name} is an independent design and software studio. We connect the tools you
          already use, automate the paperwork between them, and build what’s missing.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link href={ROUTE.contact} className="action link-arrow">
            {INVITATION} <Arrow />
          </Link>
          <Link href={ROUTE.work} className="text-label underline">
            See the work
          </Link>
        </div>
      </div>
      <Plate scene="hero" surface="plate" className="col-span-full mt-12 h-[58svh] min-h-80 md:mt-14" />
      <p className="col-span-full mt-4 flex justify-between text-label">
        <span>{SITE.location}</span>
        <span>{SITE.domain}</span>
      </p>
    </section>
  );
}
