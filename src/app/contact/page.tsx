import type { Metadata } from "next";
import { EnquiryFunnel } from "@/components/enquiry/EnquiryFunnel";
import { Plate } from "@/components/Plate";
import { INVITATION, SITE } from "@/content/site";

export const metadata: Metadata = {
  title: INVITATION,
  description:
    "Tell Arbour Works which bit of the job is slowing the team down. A few taps and one short answer, then pick a time to talk or get a reply by email.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  const { street, suburb, state, postcode } = SITE.address;

  return (
    <section className="page-grid pt-12 pb-24 md:pt-16 md:pb-40">
      <div className="col-span-full md:col-span-6">
        <h1 className="text-section">{INVITATION}</h1>
        <p className="mt-4 max-w-[46ch] text-muted">
          A few taps and one short answer. Then pick a time to talk, or we’ll reply by email.
        </p>
        <div className="mt-12">
          <EnquiryFunnel />
        </div>
      </div>

      <aside className="col-span-full mt-16 md:sticky md:top-[calc(var(--aw-header)+24px)] md:col-span-5 md:col-start-8 md:mt-0 md:self-start">
        <Plate scene="enquiry" surface="plate" />
        <h2 className="mt-8 text-label text-muted">The studio</h2>
        <address className="mt-2 not-italic">
          {street}
          <br />
          {suburb} {state} {postcode}
        </address>
      </aside>
    </section>
  );
}
