import { type Step, STEPS } from "./enquiry";

/**
 * How far through the enquiry the visitor is, 0 to 1. The form writes it and
 * the 3D letter beside the form plays to it.
 */
let moment = 0;
const listeners = new Set<() => void>();

/** The moment the letter rests on while a step is being answered. It is sent at 1. */
export const momentOf = (step: Step) => STEPS.indexOf(step) / STEPS.length;

export function setEnquiryMoment(next: number) {
  moment = next;
  listeners.forEach((listener) => listener());
}

export const readEnquiryMoment = () => moment;

/** Calls `listener` whenever the moment changes. Returns the function that stops it. */
export function onEnquiryMoment(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
