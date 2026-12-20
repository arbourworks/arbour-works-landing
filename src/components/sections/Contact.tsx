import { ANCHOR, SITE } from "@/content/site";
import { ContactForm } from "../ContactForm";
import { Logo } from "../Logo";
import { Plate } from "../Plate";

/** The page's one invitation, and the footer beneath it on the same ink band. */
export function Contact() {
  return (
    <section id={ANCHOR.contact} className="on-ink mt-24 pt-24 md:mt-40 md:pt-32">
      <div className="page-grid">
        <div className="col-span-full md:col-span-6">
          <h2 className="text-section">Have a project in mind?</h2>
          <p className="mt-6 max-w-[30ch] text-intro text-ivory/80">
            Tell us which bit of the job is slowing the team down. We’ll read it and write back.
          </p>
          <Plate scene="contact" surface="page" className="mt-10 text-lemon" />
        </div>
        <div className="col-span-full mt-12 md:col-span-5 md:col-start-8 md:mt-0">
          <ContactForm />
        </div>
      </div>

      <footer className="page-grid mt-24 border-t border-ivory/20 py-10">
        <Logo tone="reverse" className="col-span-full h-auto w-[140px] md:col-span-6 md:w-[168px]" />
        <p className="col-span-full mt-8 flex justify-between text-label md:col-span-6 md:mt-0 md:items-center">
          <span>{SITE.location}</span>
          <span>{SITE.domain}</span>
        </p>
      </footer>
    </section>
  );
}
