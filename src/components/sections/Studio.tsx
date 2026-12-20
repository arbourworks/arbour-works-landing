import { SITE } from "@/content/site";
import { Plate } from "../Plate";

export function Studio() {
  return (
    <section className="page-grid mt-24 items-center md:mt-40">
      <div className="col-span-full md:col-span-6">
        <h2 className="text-section">Built by engineers from YC startups</h2>
        <p className="mt-6 text-intro">
          Every engineer at {SITE.name} built product at a Y Combinator startup in Silicon Valley before building it
          here.
        </p>
        <p className="mt-6 max-w-[60ch] text-muted">
          We’re an independent design and software studio in Melbourne. We work with businesses and agencies, from
          the first sketch to launch.
        </p>
      </div>
      <Plate scene="studio" surface="page" className="col-span-full mt-10 text-ink md:col-span-6 md:mt-0" />
    </section>
  );
}
