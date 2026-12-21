import { JsonLd } from "@/components/JsonLd";
import { Plate } from "@/components/Plate";
import { Invitation } from "@/components/sections/Invitation";
import { Location } from "@/components/sections/Location";
import { Process } from "@/components/sections/Process";
import { CAPABILITIES } from "@/content/about";
import { META } from "@/content/meta";
import { ROUTE, SITE } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { studioPage } from "@/lib/schema";

export const metadata = pageMetadata({ ...META.about, path: ROUTE.about });

export default function About() {
  return (
    <>
      <JsonLd data={studioPage("AboutPage", ROUTE.about, META.about)} />
      <section className="page-grid pt-12 md:pt-16">
        <h1 className="col-span-full text-display md:col-span-8">
          {SITE.descriptor}
          <span aria-hidden className="text-lemon">
            .
          </span>
        </h1>
        <p className="col-span-full mt-8 text-intro md:col-span-4 md:mt-0 md:self-end md:text-body">
          {SITE.about}
        </p>
        <Plate scene="hero" className="col-span-full mt-12 h-[44svh] min-h-64 md:mt-14" />
      </section>

      <section className="page-grid mt-24 md:mt-40">
        <div className="col-span-full md:col-span-5">
          <h2 className="text-section">Who does the work</h2>
          <Plate scene="studio" className="mt-8 text-ink md:mt-12" />
        </div>
        <div className="col-span-full mt-6 md:col-span-6 md:col-start-7 md:mt-0">
          <p className="text-intro">
            Every engineer at {SITE.name} built product at a Y Combinator startup in Silicon Valley before building
            it here.
          </p>
          <p className="mt-6 max-w-[60ch] text-muted">
            One studio does the design and the engineering, so nothing is lost between the drawing and the build.
          </p>
        </div>
        <ul className="col-span-full mt-16 grid gap-x-(--aw-gap) md:grid-cols-3">
          {CAPABILITIES.map((capability) => (
            <li key={capability.title} className="border-t border-line py-5">
              <h3 className="text-intro">{capability.title}</h3>
              <p className="mt-2 text-muted">{capability.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <Process />

      <Location />

      <Invitation />
    </>
  );
}
