import { useId, useRef } from "react";
import { type Enquiry, ruleFor } from "@/lib/enquiry";

type Props = {
  name: keyof Enquiry;
  legend: string;
  /** Tick boxes, for a question with several answers. Otherwise one answer. */
  several?: boolean;
  /** One or more answers picked earlier. */
  draft?: string | string[];
  error?: string;
  /** Runs when an answer is picked. `tapped` is true for a mouse or a finger, false for the keyboard. */
  onPick?: (value: string, tapped: boolean) => void;
};

/** A question answered by picking from the rule's choices. Each choice is one large target. */
export function Choices({ name, legend, several = false, draft, error, onPick }: Props) {
  const id = useId();
  const tapped = useRef(false);
  const { choices = [], missing } = ruleFor(name);
  const picked = [draft ?? []].flat();

  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="flex w-full justify-between text-label">
        {legend}
        {!missing && <span className="text-muted">Optional</span>}
      </legend>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {choices.map((choice) => (
          <label
            key={choice.value}
            onPointerDown={() => {
              tapped.current = true;
            }}
            className="flex min-h-12 cursor-pointer items-center border border-line px-4 py-3 transition-colors has-checked:border-ink has-checked:bg-ink has-checked:text-ivory has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
          >
            <input
              type={several ? "checkbox" : "radio"}
              name={name}
              value={choice.value}
              defaultChecked={picked.includes(choice.value)}
              required={Boolean(missing) && !several}
              onChange={() => {
                onPick?.(choice.value, tapped.current);
                tapped.current = false;
              }}
              className="sr-only"
            />
            {choice.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-label">
          <strong className="font-medium">Fix this:</strong> {error}
        </p>
      )}
    </fieldset>
  );
}
