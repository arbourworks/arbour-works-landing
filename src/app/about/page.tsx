import { JsonLd } from "@/components/JsonLd";
import { Plate } from "@/components/Plate";
import { Invitation } from "@/components/sections/Invitation";
import { Location } from "@/components/sections/Location";
import { Process } from "@/components/sections/Process";
import { CAPABILITIES } from "@/content/about";
import { META } from "@/content/meta";
import { SITE } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { studioPage } from "@/lib/schema";

export const metadata = pageMetadata(META.about);

export default function About() {
  return (
    <>
      <JsonLd data={studioPage("AboutPage", META.about)} />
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
            Every engineer at {SITE.name} has deep experience in their field. We match that experience to your project.
          </p>
          <p className="mt-6 max-w-[60ch] text-muted">
            If you need to get a first version into customers’ hands quickly, we have engineers who’ve done that
            at Y Combinator startups.
          </p>
          <p className="mt-6 max-w-[60ch] text-muted">
            If you handle sensitive data, you can work with cyber security specialists who’ve held government
            security clearances.
          </p>
          <p className="mt-6 max-w-[60ch] text-muted">
            Need someone who can work across the whole product? We have all-rounders who’ve worked at AWS,
            Google or Microsoft.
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
