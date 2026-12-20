import { SERVICES } from "@/content/services";
import { Plate } from "../Plate";
import { ServiceBlock } from "../ServiceBlock";

export function Work() {
  return (
    <section id="work" className="mt-24 md:mt-40">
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

      {/* A plain block on phones, so the model stays pinned above every service. Twelve columns from tablet up. */}
      <div className="page-container mt-12 md:mt-8 md:grid md:grid-cols-12 md:gap-x-(--aw-gap)">
        {/* On phones the ivory band under the plate is where the text slides out of sight. */}
        <div className="sticky top-(--aw-header) z-10 bg-ivory pb-4 md:col-span-8 md:col-start-5 md:row-start-1 md:flex md:h-[calc(100svh-var(--aw-header))] md:items-center md:self-start md:bg-transparent md:pb-0">
          <Plate scene="work" surface="plate" className="max-h-[calc(100svh-var(--aw-header)-48px)]" />
        </div>
        {/* The space under the last service keeps the plate pinned until its model has finished playing. */}
        <div className="md:col-span-4 md:row-start-1 md:pr-6 md:pb-[50svh]">
          {SERVICES.map((service) => (
            <ServiceBlock key={service.id} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}
