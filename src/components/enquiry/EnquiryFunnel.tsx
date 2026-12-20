"use client";

import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { submitEnquiry } from "@/app/actions";
import { SITE } from "@/content/site";
import { checkEnquiry, type EnquiryErrors, isProject, readEnquiry, type Step, stepsFor, TRAP_FIELD } from "@/lib/enquiry";
import { setEnquiryMoment } from "@/lib/enquiryStage";
import { saveDraft, useSavedDraft } from "@/lib/useSavedDraft";
import { Arrow } from "../Arrow";
import { Booking } from "./Booking";
import { Choices } from "./Choices";
import { TextField } from "./TextField";

const never = () => () => {};

/** What each step asks. A plain question changes the wording of the step that takes typing. */
const headingOf = (step: Step, need: string) =>
  ({
    need: "What can we help with?",
    timing: "When would you like to start?",
    role: "Where do you sit in the decision?",
    job: isProject(need) ? "What’s the problem, in your own words?" : "What’s the question?",
    contact: "Where should we reply?",
  })[step];

/**
 * The enquiry, one step at a time. It is one form throughout, so every answer
 * is still on the page when the last step submits. Without JavaScript all the
 * steps show at once and the same form posts to the same action.
 */
export function EnquiryFunnel() {
  const [state, submit, sending] = useActionState(submitEnquiry, { status: "idle" });
  const hydrated = useSyncExternalStore(never, () => true, () => false);
  const saved = useSavedDraft();
  const draft = "draft" in state ? state.draft : saved;

  const form = useRef<HTMLFormElement>(null);
  const [picked, setPicked] = useState<string>();
  const need = picked ?? draft?.need ?? "";
  const steps = stepsFor(need);
  const [index, setIndex] = useState(0);
  const step = steps[Math.min(index, steps.length - 1)];
  const last = step === steps.at(-1);

  const [found, setFound] = useState<EnquiryErrors>({});
  const errors = state.status === "invalid" ? { ...state.errors, ...found } : found;
  const sent = state.status === "sent";

  useEffect(() => {
    setEnquiryMoment(sent ? 1 : index / steps.length);
  }, [sent, index, steps.length]);

  useEffect(() => {
    if (sent) saveDraft(null);
  }, [sent]);

  /** Moves to a step, names it in the tab, and puts focus on its heading so the change is announced. */
  const show = (next: number, route = steps) => {
    setIndex(next);
    setFound({});
    document.title = `Step ${next + 1} of ${route.length}: ${headingOf(route[next], need)} / ${SITE.name}`;
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[data-current] h2")?.focus());
  };

  /** Checks the current step. Returns whether it can be left, and points at the first problem if not. */
  const stepIsComplete = () => {
    if (!form.current) return false;
    const problems = checkEnquiry(readEnquiry(new FormData(form.current)), step);
    setFound(problems);
    const first = Object.keys(problems)[0];
    if (first) form.current.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return !first;
  };

  /** A tap on a single answer moves straight on. A keyboard pick waits for Continue. */
  const afterPick = (tapped: boolean, route = steps) => {
    if (tapped) show(index + 1, route);
  };

  if (sent) return <Booking enquiry={state.enquiry} />;

  return (
    <form
      ref={form}
      action={submit}
      noValidate
      onChange={() => form.current && saveDraft(readEnquiry(new FormData(form.current)))}
      onSubmit={(event) => {
        if (sending || !stepIsComplete()) event.preventDefault();
      }}
    >
      {hydrated && (
        <p className="flex items-center gap-6 text-label text-muted">
          <span aria-live="polite">
            Step {index + 1} of {steps.length}
          </span>
          {index > 0 && (
            <button type="button" onClick={() => show(index - 1)} className="cursor-pointer text-ink underline">
              Back
            </button>
          )}
        </p>
      )}

      {steps.map((name) => (
        <section
          key={name}
          hidden={hydrated && name !== step}
          data-current={name === step ? "" : undefined}
          className="mt-6 grid gap-8 not-last:mb-16"
        >
          <h2 tabIndex={-1} className="text-title outline-none">
            {headingOf(name, need)}
          </h2>

          {name === "need" && (
            <Choices
              name="need"
              legend="Pick the closest one"
              draft={need}
              error={errors.need}
              onPick={(value, tapped) => {
                setPicked(value);
                afterPick(tapped, stepsFor(value));
              }}
            />
          )}

          {name === "timing" && (
            <Choices
              name="timing"
              legend="A rough idea is fine"
              draft={draft?.timing}
              error={errors.timing}
              onPick={(_, tapped) => afterPick(tapped)}
            />
          )}

          {name === "role" && (
            <Choices
              name="role"
              legend="So we know who to write for"
              draft={draft?.role}
              error={errors.role}
              onPick={(_, tapped) => afterPick(tapped)}
            />
          )}

          {name === "job" && (
            <>
              <TextField
                name="message"
                label={isProject(need) ? "Which bit takes the time, or goes wrong?" : "Your question"}
                input={{ type: "text", autoComplete: "off" }}
                hint="A sentence or two is plenty."
                required={!isProject(need)}
                draft={draft?.message}
                error={errors.message}
              />
              {isProject(need) && (
                <Choices name="tools" legend="What do you use for it now?" several draft={draft?.tools} error={errors.tools} />
              )}
            </>
          )}

          {name === "contact" && (
            <>
              <TextField name="name" label="Name" input={{ type: "text", autoComplete: "name" }} draft={draft?.name} error={errors.name} />
              <TextField name="email" label="Email" input={{ type: "email", autoComplete: "email" }} draft={draft?.email} error={errors.email} />
              <TextField name="company" label="Company" input={{ type: "text", autoComplete: "organization" }} draft={draft?.company} error={errors.company} />
              <TextField
                name="phone"
                label="Phone"
                input={{ type: "tel", autoComplete: "tel" }}
                hint="Only if you’d rather we call."
                draft={draft?.phone}
                error={errors.phone}
              />
              <p className="max-w-[60ch] text-label text-muted">
                {SITE.name} uses what you send to reply to your enquiry, and for nothing else. It reaches our inbox
                through Resend, our email provider, which may store it overseas. If you book a call, Google handles
                the booking. Ask us at any time to show you, correct or delete what we hold.
              </p>
            </>
          )}
        </section>
      ))}

      {/* Hidden from people and from assistive technology. Only a bot fills it in. */}
      <input type="text" name={TRAP_FIELD} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
        {last || !hydrated ? (
          <button type="submit" aria-disabled={sending} className="action link-arrow">
            {sending ? "Sending" : "Send enquiry"} <Arrow />
          </button>
        ) : (
          <button type="button" onClick={() => stepIsComplete() && show(index + 1)} className="action link-arrow">
            Continue <Arrow />
          </button>
        )}
        <p role="alert" className="text-label">
          {state.status === "failed" && "The enquiry didn’t send. Your answers are safe. Try again in a minute."}
        </p>
      </div>
    </form>
  );
}
