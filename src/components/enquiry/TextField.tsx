import { useId } from "react";
import { type Enquiry, ruleFor } from "@/lib/enquiry";

type Props = {
  name: keyof Enquiry;
  label: string;
  /** Sets the input type and the browser's autofill. */
  input: { type: "text" | "email" | "tel"; autoComplete: string };
  hint?: string;
  /** Overrides the rule, for an answer that only some visitors must give. */
  required?: boolean;
  draft?: string;
  error?: string;
};

const CONTROL = "mt-2 w-full border-b border-ink/40 bg-transparent py-3 aria-invalid:border-ink";

/** One answer typed on a line, or over several when its rule allows. Required and length come from the rule. */
export function TextField({ name, label, input, hint, required, draft, error }: Props) {
  const id = useId();
  const { max, missing, multiline } = ruleFor(name);
  const mustAnswer = required ?? Boolean(missing);
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const shared = {
    id,
    name,
    maxLength: max,
    required: mustAnswer,
    defaultValue: draft,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": described,
  };

  return (
    <div>
      <label htmlFor={id} className="flex justify-between text-label">
        {label}
        {!mustAnswer && <span className="text-muted">Optional</span>}
      </label>
      {multiline ? (
        <textarea {...shared} rows={4} className={`${CONTROL} resize-y`} />
      ) : (
        <input {...shared} {...input} className={CONTROL} />
      )}
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-label text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-label">
          <strong className="font-medium">Fix this:</strong> {error}
        </p>
      )}
    </div>
  );
}
