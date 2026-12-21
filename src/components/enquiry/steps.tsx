import Link from "next/link";
import type { ReactNode } from "react";
import { ROUTE, SITE } from "@/content/site";
import {
  type Enquiry,
  type EnquiryErrors,
  fieldsOn,
  isPicked,
  isProject,
  mustAnswer,
  RULES,
  type Step,
} from "@/lib/enquiry";
import { Choices } from "./Choices";
import { TextField } from "./TextField";

/**
 * What each step is called, and anything it says under its fields. A plain
 * question changes the wording of the step that takes typing.
 */
const STEP_COPY: Record<Step, { heading: (need: string) => string; note?: ReactNode }> = {
  need: { heading: () => "What can we help with?" },
  timing: { heading: () => "When would you like to start?" },
  role: { heading: () => "Where do you sit in the decision?" },
  job: { heading: (need) => (isProject(need) ? "What’s the problem, in your own words?" : "What’s the question?") },
  contact: {
    heading: () => "Where should we reply?",
    note: (
      <p className="max-w-[60ch] text-label text-muted">
        {SITE.name} uses what you send to reply to your enquiry, and for nothing else. It reaches our inbox through
        Resend, our email provider, which may store it overseas.
        {SITE.bookingUrl && " If you book a call, Google handles the booking."} Ask us at any time to show you, correct
        or delete what we hold. The{" "}
        <Link href={ROUTE.privacy} className="underline">
          privacy policy
        </Link>{" "}
        has the rest.
      </p>
    ),
  },
};

export const headingOf = (step: Step, need: string) => STEP_COPY[step].heading(need);

/** How an answer is asked for. Which step it is on, and who is asked, come from its rule. */
type Wording = {
  label: (need: string) => string;
  hint?: string;
  /** For a typed answer: the kind of input and the browser's autofill. */
  type?: "email" | "tel";
  autoComplete?: string;
};

const WORDING: Record<keyof Enquiry, Wording> = {
  need: { label: () => "Pick the closest one" },
  timing: { label: () => "A rough idea is fine" },
  role: { label: () => "So we know who to write for" },
  message: {
    label: (need) => (isProject(need) ? "Which bit takes the time, or goes wrong?" : "Your question"),
    hint: "A sentence or two is plenty.",
  },
  tools: { label: () => "What do you use for it now?" },
  name: { label: () => "Name", autoComplete: "name" },
  email: { label: () => "Email", type: "email", autoComplete: "email" },
  company: { label: () => "Company", autoComplete: "organization" },
  phone: { label: () => "Phone", type: "tel", autoComplete: "tel", hint: "Only if you’d rather we call." },
};

type Props = {
  step: Step;
  need: string;
  draft?: Enquiry;
  errors: EnquiryErrors;
  /** Runs when a one-tap step is answered with a mouse or a finger, with the answer and what it answers. */
  onTap: (field: keyof Enquiry, value: string) => void;
};

/** What a step shows under its heading: each answer its rules ask this visitor for, in order. */
export function StepBody({ step, need, draft, errors, onTap }: Props) {
  const fields = fieldsOn(step, need);
  // A step that asks for one pick and nothing else is answered with a single tap.
  const [first] = fields;
  const oneTap = fields.length === 1 && isPicked(first) && !("several" in RULES[first]);

  return (
    <>
      {fields.map((field) => {
        const { label, ...wording } = WORDING[field];
        const required = mustAnswer(RULES[field], need);
        return isPicked(field) ? (
          <Choices
            key={field}
            name={field}
            legend={label(need)}
            required={required}
            draft={draft?.[field]}
            error={errors[field]}
            onTap={oneTap ? (value) => onTap(field, value) : undefined}
          />
        ) : (
          <TextField
            key={field}
            name={field}
            label={label(need)}
            required={required}
            draft={draft?.[field]}
            error={errors[field]}
            {...wording}
          />
        );
      })}
      {STEP_COPY[step].note}
    </>
  );
}
