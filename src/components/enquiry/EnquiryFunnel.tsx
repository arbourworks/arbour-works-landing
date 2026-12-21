"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from "react";
import { submitEnquiry } from "@/app/actions";
import { SITE } from "@/content/site";
import {
  checkEnquiry,
  type EnquiryErrors,
  type EnquiryState,
  firstStepWithProblem,
  momentOf,
  readEnquiry,
  stepsFor,
  TRAP_FIELD,
} from "@/lib/enquiry";
import { setEnquiryMoment } from "@/lib/enquiryStage";
import { saveDraft, useSavedDraft } from "@/lib/useSavedDraft";
import { Arrow } from "../Arrow";
import { Booking } from "./Booking";
import { headingOf, StepBody } from "./steps";

/**
 * One enquiry after another. Next keeps the last three pages mounted and
 * hides the ones the visitor has left, so a sent enquiry is cleared as they
 * leave and they come back to an empty form. One that is half filled in is
 * kept: on the step they left, or, once the page has dropped out of those
 * three and mounts afresh, restored from the saved draft.
 */
export function EnquiryFunnel() {
  const [round, startAfresh] = useReducer((count: number) => count + 1, 0);
  return <Enquiry key={round} onLeavingOnceSent={startAfresh} />;
}

/**
 * The enquiry, one step at a time. It is one form throughout, so every answer
 * is still on the page when the last step sends it. Without JavaScript every
 * step shows at once and the browser posts the same form to the same action.
 */
function Enquiry({ onLeavingOnceSent }: { onLeavingOnceSent: () => void }) {
  const [state, submit, sending] = useActionState(submitEnquiry, { status: "idle" });
  const saved = useSavedDraft();
  const draft = "draft" in state ? state.draft : saved;

  const form = useRef<HTMLFormElement>(null);
  const [answered, setAnswered] = useState<string>();
  const need = answered ?? draft?.need ?? "";
  const steps = stepsFor(need);
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const last = index === steps.length - 1;

  const [errors, setErrors] = useState<EnquiryErrors>({});
  const sent = state.status === "sent";

  // The server finds problems when the form was posted before the page could check it: by a browser
  // without JavaScript, or by a press that beat the scripts. Each such answer is taken up once, as
  // it arrives, and the form opens on the first step that has a problem.
  const [heard, setHeard] = useState<EnquiryState>();
  if (state.status === "invalid" && heard !== state) {
    setHeard(state);
    setErrors(state.errors);
    setIndex(firstStepWithProblem(state.errors, state.draft.need));
  }

  useEffect(() => {
    setEnquiryMoment(sent ? 1 : momentOf(step));
  }, [sent, step]);

  useEffect(() => {
    if (sent) saveDraft(null);
  }, [sent]);

  // Leaving the page hides it, which runs this clean-up. After a sent enquiry that starts the next one.
  useLayoutEffect(() => (sent ? onLeavingOnceSent : undefined), [sent, onLeavingOnceSent]);

  // Once the visitor has moved, the tab names the step and focus goes to its heading, so the
  // change is announced. The page's own title is left alone until then, and comes back once sent.
  const pageTitle = useRef<string>(null);
  const shown = useRef(step);
  const announce = useEffectEvent(() => {
    if (shown.current === step && !sent) return;
    shown.current = step;
    pageTitle.current ??= document.title;
    document.title = sent
      ? pageTitle.current
      : `Step ${index + 1} of ${steps.length}: ${headingOf(step, need)} / ${SITE.name}`;
    form.current?.querySelector<HTMLElement>("[data-current] h2")?.focus();
  });
  useEffect(() => announce(), [step, sent]);

  const show = (next: number) => {
    setIndex(next);
    setErrors({});
  };

  /** Checks the current step. Returns whether it can be left, and points at the first problem if not. */
  const stepIsComplete = () => {
    if (!form.current) return false;
    const problems = checkEnquiry(readEnquiry(new FormData(form.current)), step);
    setErrors(problems);
    const first = Object.keys(problems)[0];
    if (first) form.current.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return !first;
  };

  if (sent) return <Booking enquiry={state.enquiry} />;

  return (
    <form
      // Answers saved before a reload arrive once the page has hydrated. The form is mounted afresh
      // with them, because a choice only takes its starting answer when it mounts.
      key={saved ? "restored" : "fresh"}
      ref={form}
      action={submit}
      noValidate
      onChange={() => {
        if (!form.current) return;
        const now = readEnquiry(new FormData(form.current));
        saveDraft(now);
        setAnswered(now.need);
      }}
      onSubmit={(event) => {
        // The button and the Enter key both arrive here, and only a complete last step is sent.
        // It is sent from here, not by the browser, so a failed send leaves every answer in place.
        event.preventDefault();
        if (sending || !stepIsComplete()) return;
        if (!last) return show(index + 1);
        const answers = new FormData(event.currentTarget);
        startTransition(() => submit(answers));
      }}
    >
      <p className="flex items-center gap-6 text-label text-muted noscript:hidden">
        <span aria-live="polite">
          Step {index + 1} of {steps.length}
        </span>
        {index > 0 && (
          <button type="button" onClick={() => show(index - 1)} className="cursor-pointer text-ink underline">
            Back
          </button>
        )}
      </p>

      {steps.map((name) => (
        <section
          key={name}
          data-current={name === step ? "" : undefined}
          className={`mt-6 gap-8 noscript:mb-16 ${name === step ? "grid" : "hidden noscript:grid"}`}
        >
          <h2 tabIndex={-1} className="text-title outline-none">
            {headingOf(name, need)}
          </h2>
          <StepBody
            step={name}
            need={need}
            draft={draft}
            errors={errors}
            onTap={(field, value) => {
              // What the visitor needs decides the steps that follow, so it is taken up with the move.
              if (field === "need") setAnswered(value);
              show(index + 1);
            }}
          />
        </section>
      ))}

      {/* Hidden from people and from assistive technology. Only a bot fills it in. */}
      <input type="text" name={TRAP_FIELD} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
        <button type="submit" aria-disabled={sending} className="action link-arrow">
          <span className="noscript:hidden">{sending ? "Sending" : last ? "Send enquiry" : "Continue"}</span>
          <span className="hidden noscript:inline">Send enquiry</span>
          <Arrow />
        </button>
        <p role="alert" className="text-label">
          {/* Taken away while a send is under way, so a second failure is announced like the first. */}
          {!sending && state.status === "failed" && "The enquiry didn’t send. Your answers are safe. Try again in a minute."}
        </p>
      </div>
    </form>
  );
}
