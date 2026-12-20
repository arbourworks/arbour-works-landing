"use client";

import { useActionState, useId } from "react";
import { submitEnquiry } from "@/app/actions";
import type { Enquiry } from "@/lib/enquiry";
import { Arrow } from "./Arrow";

const INPUT = "mt-2 w-full border-b border-ivory/40 bg-transparent py-3 text-ivory aria-invalid:border-lemon";

type FieldProps = {
  name: keyof Enquiry;
  label: string;
  /** Sets the input type and the browser's autofill. Leave out for the long message. */
  input?: { type: "text" | "email"; autoComplete: string };
  optional?: boolean;
  draft?: string;
  error?: string;
};

function Field({ name, label, input, optional = false, draft, error }: FieldProps) {
  const id = useId();
  const shared = {
    id,
    name,
    required: !optional,
    defaultValue: draft,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    className: INPUT,
  };

  return (
    <div>
      <label htmlFor={id} className="flex justify-between text-label">
        {label}
        <span className="text-ivory/60">{optional ? "Optional" : "Required"}</span>
      </label>
      {input ? <input {...shared} {...input} /> : <textarea {...shared} rows={4} className={`${INPUT} resize-y`} />}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-label text-lemon">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm() {
  const [state, submit, sending] = useActionState(submitEnquiry, { status: "idle" });

  if (state.status === "sent") {
    return (
      <p role="status" className="text-intro">
        Sent. We’ll write back to the address you gave.
      </p>
    );
  }

  const draft = "draft" in state ? state.draft : undefined;
  const errors = state.status === "invalid" ? state.errors : {};

  return (
    <form action={submit} noValidate className="grid gap-8">
      <Field name="name" label="Name" input={{ type: "text", autoComplete: "name" }} draft={draft?.name} error={errors.name} />
      <Field name="email" label="Email" input={{ type: "email", autoComplete: "email" }} draft={draft?.email} error={errors.email} />
      <Field name="company" label="Company" input={{ type: "text", autoComplete: "organization" }} optional draft={draft?.company} error={errors.company} />
      <Field name="message" label="What’s the job?" draft={draft?.message} error={errors.message} />

      {/* Hidden from people and from assistive technology. See TRAP_FIELD in the action. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <button type="submit" disabled={sending} className="action link-arrow">
          {sending ? "Sending" : "Send enquiry"} <Arrow />
        </button>
        <p role="alert" className="text-label text-lemon">
          {state.status === "failed" && "The enquiry didn’t send. Your draft’s safe. Try again in a minute."}
        </p>
      </div>
    </form>
  );
}
