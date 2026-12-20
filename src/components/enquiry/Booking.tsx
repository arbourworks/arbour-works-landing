"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/content/site";
import { type Enquiry, isProject } from "@/lib/enquiry";

/**
 * What the visitor sees once the enquiry is sent: what happens next, and for
 * a project the chance to book a call. Booking is offered, never required,
 * and declining it carries the same weight as taking it.
 */
export function Booking({ enquiry }: { enquiry: Enquiry }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [declined, setDeclined] = useState(false);
  const offerCall = isProject(enquiry.need) && SITE.bookingUrl !== "" && !declined;

  // The form the visitor was in has gone, so focus moves to what replaced it.
  useEffect(() => heading.current?.focus(), []);

  return (
    <div>
      <h2 ref={heading} tabIndex={-1} className="text-title outline-none">
        Got it.
      </h2>
      <p role="status" className="mt-4 max-w-[46ch] text-intro">
        We’ll reply by email within {SITE.replyWithin}.
      </p>

      {offerCall && (
        <div className="mt-12 border-t border-line pt-8">
          <h3 className="text-intro">Rather talk it through? Pick a time.</h3>
          {/* Google's booking page asks for these again and cannot be prefilled, so they are here to copy. */}
          <p className="mt-2 text-muted">
            The calendar will ask for your details again: <span className="text-ink">{enquiry.name}</span>,{" "}
            <span className="text-ink">{enquiry.email}</span>.
          </p>
          <iframe
            src={SITE.bookingUrl}
            title="Book a call with Arbour Works"
            loading="lazy"
            className="mt-6 h-[640px] w-full border border-line"
          />
          <button
            type="button"
            // The button goes with the calendar, so focus returns to the heading above.
            onClick={() => {
              setDeclined(true);
              heading.current?.focus();
            }}
            className="action mt-6 bg-ivory noscript:hidden"
          >
            No thanks, email is fine
          </button>
        </div>
      )}
    </div>
  );
}
