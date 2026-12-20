import { SERVICES } from "@/content/services";
import { ANCHOR } from "@/content/site";
import { Plate } from "../Plate";
import { ServiceBlock } from "../ServiceBlock";

export function Work() {
  return (
    <section id={ANCHOR.work} className="mt-24 md:mt-40">
      <div className="page-grid">
        <h2 className="col-span-full text-section md:col-span-4">What we do</h2>
        <div className="col-span-full mt-6 md:col-span-7 md:col-start-6 md:mt-0">
          <p className="text-intro">
            We design brands and build software. Usually after a good look at the spreadsheet holding the place
            together.
          </p>
          <p className="mt-6 max-w-[60ch] text-muted">
            Six examples follow. Each one runs as you scroll, from how the job works today to how it works once
            we’ve built it.
          </p>
        </div>
      </div>

      {/* A plain block on phones, so the model can stay pinned above every service. */}
      <div className="mx-auto mt-12 max-w-(--container-page) px-(--aw-margin) md:mt-8 md:grid md:grid-cols-12 md:gap-x-(--aw-gap)">
        {/* The plate keeps the proportions the models are framed for. On desktop it is pinned near the middle of the space under the header. */}
        <div className="sticky top-(--aw-header) z-10 md:top-[max(var(--aw-header)+24px,50svh+var(--aw-header)/2-270px)] md:col-span-8 md:col-start-5 md:row-start-1 md:self-start">
          <Plate scene="work" surface="plate" className="max-h-[calc(100svh-var(--aw-header)-48px)]" />
        </div>
        <div className="md:col-span-4 md:row-start-1 md:pr-6">
          {SERVICES.map((service) => (
            <ServiceBlock key={service.id} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}
