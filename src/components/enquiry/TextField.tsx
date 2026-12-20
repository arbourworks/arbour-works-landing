import { useId } from "react";
import { mustAnswer, TEXT_RULES } from "@/lib/enquiry";

type Props = {
  name: keyof typeof TEXT_RULES;
  label: string;
  /** What the visitor needs, which decides whether some answers are required. */
  need: string;
  /** For a one-line answer: the input type and the browser's autofill. */
  type?: "text" | "email" | "tel";
  autoComplete?: string;
  hint?: string;
  draft?: string;
  error?: string;
};

const CONTROL = "mt-2 w-full border-b border-ink/40 bg-transparent py-3 aria-invalid:border-ink";

/**
 * One typed answer, on a line or over several as its rule says. Whether it
 * is required and how long it may be also come from the rule.
 */
export function TextField({ name, label, need, type = "text", autoComplete = "off", hint, draft, error }: Props) {
  const id = useId();
  const rule = TEXT_RULES[name];
  const required = mustAnswer(rule, need);
  const control = {
    id,
    name,
    maxLength: rule.max,
    required,
    defaultValue: draft,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
  };

  return (
    <div>
      <label htmlFor={id} className="flex justify-between text-label">
        {label}
        {!required && <span className="text-muted">Optional</span>}
      </label>
      {"multiline" in rule ? (
        <textarea {...control} rows={4} className={`${CONTROL} resize-y`} />
      ) : (
        <input {...control} type={type} autoComplete={autoComplete} className={CONTROL} />
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-label text-muted">
          {hint}
        </p>
      )}
      {error && <Problem id={`${id}-error`}>{error}</Problem>}
    </div>
  );
}

/** What is wrong with an answer, worded so it does not rely on colour. */
export function Problem({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="mt-2 text-label">
      <strong className="font-medium">Fix this:</strong> {children}
    </p>
  );
}
