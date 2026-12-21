import { EnquiryFunnel } from "@/components/enquiry/EnquiryFunnel";
import { JsonLd } from "@/components/JsonLd";
import { Plate } from "@/components/Plate";
import { Location } from "@/components/sections/Location";
import { META } from "@/content/meta";
import { INVITATION, SITE } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import { studioPage } from "@/lib/schema";

export const metadata = pageMetadata(META.contact);

export default function Contact() {
  return (
    <div className="pb-24 md:pb-40">
      <JsonLd data={studioPage("ContactPage", META.contact)} />
      <section className="page-grid pt-12 md:pt-16">
        <div className="col-span-full md:col-span-6">
          <h1 className="text-section">{INVITATION}</h1>
          <p className="mt-4 max-w-[46ch] text-muted">
            A few taps and one short answer. We’ll reply by email within {SITE.replyWithin}.
            {SITE.bookingUrl && " For a project, you can also pick a time to talk."}
          </p>
          <div className="mt-12">
            <EnquiryFunnel />
          </div>
        </div>

        <div className="col-span-full mt-16 md:sticky md:top-pinned md:col-span-5 md:col-start-8 md:mt-0 md:self-start">
          <Plate scene="enquiry" />
        </div>
      </section>

      <Location />
    </div>
  );
}
