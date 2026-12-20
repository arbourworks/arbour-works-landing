import { SITE } from "@/content/site";
import { type Enquiry, type EnquiryErrors, isProject, type Step } from "@/lib/enquiry";
import { Choices } from "./Choices";
import { TextField } from "./TextField";

/**
 * What each step asks. A step with `pick` is one question answered with one
 * tap. A plain question changes the wording of the step that takes typing.
 */
const ASKS: Record<Step, { heading: (need: string) => string; pick?: { name: "need" | "timing" | "role"; legend: string } }> = {
  need: { heading: () => "What can we help with?", pick: { name: "need", legend: "Pick the closest one" } },
  timing: { heading: () => "When would you like to start?", pick: { name: "timing", legend: "A rough idea is fine" } },
  role: {
    heading: () => "Where do you sit in the decision?",
    pick: { name: "role", legend: "So we know who to write for" },
  },
  job: { heading: (need) => (isProject(need) ? "What’s the problem, in your own words?" : "What’s the question?") },
  contact: { heading: () => "Where should we reply?" },
};

export const headingOf = (step: Step, need: string) => ASKS[step].heading(need);

type Props = {
  step: Step;
  need: string;
  draft?: Enquiry;
  errors: EnquiryErrors;
  /** Runs when a one-tap step is answered with a mouse or a finger. */
  onTap: () => void;
};

/** What a step shows under its heading. */
export function StepBody({ step, need, draft, errors, onTap }: Props) {
  const { pick } = ASKS[step];
  if (pick) {
    return <Choices {...pick} need={need} draft={draft?.[pick.name]} error={errors[pick.name]} onTap={onTap} />;
  }

  if (step === "job") {
    return (
      <>
        <TextField
          name="message"
          label={isProject(need) ? "Which bit takes the time, or goes wrong?" : "Your question"}
          need={need}
          hint="A sentence or two is plenty."
          draft={draft?.message}
          error={errors.message}
        />
        {isProject(need) && (
          <Choices name="tools" legend="What do you use for it now?" need={need} draft={draft?.tools} error={errors.tools} />
        )}
      </>
    );
  }

  return (
    <>
      <TextField name="name" label="Name" need={need} autoComplete="name" draft={draft?.name} error={errors.name} />
      <TextField name="email" label="Email" need={need} type="email" autoComplete="email" draft={draft?.email} error={errors.email} />
      <TextField name="company" label="Company" need={need} autoComplete="organization" draft={draft?.company} error={errors.company} />
      <TextField
        name="phone"
        label="Phone"
        need={need}
        type="tel"
        autoComplete="tel"
        hint="Only if you’d rather we call."
        draft={draft?.phone}
        error={errors.phone}
      />
      <p className="max-w-[60ch] text-label text-muted">
        {SITE.name} uses what you send to reply to your enquiry, and for nothing else. It reaches our inbox through
        Resend, our email provider, which may store it overseas.
        {SITE.bookingUrl && " If you book a call, Google handles the booking."} Ask us at any time to show you,
        correct or delete what we hold.
      </p>
    </>
  );
}
