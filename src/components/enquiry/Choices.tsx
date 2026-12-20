import { useId } from "react";
import { CHOICE_RULES, isAsked, mustAnswer } from "@/lib/enquiry";
import { Problem } from "./TextField";

type Props = {
  name: keyof typeof CHOICE_RULES;
  legend: string;
  /** What the visitor needs, which decides whether they are asked this and whether they must answer. */
  need: string;
  /** One or more answers picked earlier. */
  draft?: string | string[];
  error?: string;
  /** Runs when a choice is tapped with a mouse or a finger. A keyboard pick does not run it. */
  onTap?: () => void;
};

/**
 * A question answered by picking from its rule's choices: tick boxes when the
 * rule allows several answers, otherwise one. Each choice is one large target.
 * Nothing is shown to a visitor the rule does not ask.
 */
export function Choices({ name, legend, need, draft, error, onTap }: Props) {
  const id = useId();
  const rule = CHOICE_RULES[name];
  const picked = [draft ?? []].flat();
  if (!isAsked(rule, need)) return null;

  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="flex w-full justify-between text-label">
        {legend}
        {!mustAnswer(rule, need) && <span className="text-muted">Optional</span>}
      </legend>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {rule.choices.map((choice) => (
          <label
            key={choice.value}
            onClick={(event) => {
              // Only a mouse or finger lands on the label itself. A keyboard pick, and the click a
              // label passes on to its input, land on the input.
              if (!onTap || event.target !== event.currentTarget) return;
              // The second click of a double belongs to the step before, so it picks nothing here.
              if (event.detail > 1) return event.preventDefault();
              onTap();
            }}
            className="flex min-h-12 cursor-pointer items-center border border-line px-4 py-3 transition-colors has-checked:border-ink has-checked:bg-ink has-checked:text-ivory has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
          >
            <input
              type={"several" in rule ? "checkbox" : "radio"}
              name={name}
              value={choice.value}
              defaultChecked={picked.includes(choice.value)}
              className="sr-only"
            />
            {choice.label}
          </label>
        ))}
      </div>
      {error && <Problem id={`${id}-error`}>{error}</Problem>}
    </fieldset>
  );
}
