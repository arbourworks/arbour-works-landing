import { ANCHOR, INVITATION, SITE } from "@/content/site";
import { Arrow } from "../Arrow";
import { Plate } from "../Plate";

export function Hero() {
  return (
    <section id="top" className="page-grid pt-14 md:pt-20">
      <h1 className="col-span-full text-display md:col-span-10">
        Which bit of the job still involves copying and pasting?
      </h1>
      <p className="col-span-full mt-8 text-intro md:col-span-7">
        We’ll start there. {SITE.name} is an independent design and software studio. We connect the tools you already
        use, automate the paperwork between them, and build what’s missing.
      </p>
      <div className="col-span-full mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
        <a href={`#${ANCHOR.contact}`} className="action link-arrow">
          {INVITATION} <Arrow />
        </a>
        <a href={`#${ANCHOR.work}`} className="text-label underline">
          See the work
        </a>
      </div>
      <Plate scene="hero" surface="plate" className="col-span-full mt-14 h-[58svh] min-h-80 md:mt-20" />
      <p className="col-span-full mt-4 flex justify-between text-label">
        <span>{SITE.location}</span>
        <span>{SITE.domain}</span>
      </p>
    </section>
  );
}
