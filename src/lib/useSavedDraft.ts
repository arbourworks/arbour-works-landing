"use client";

import { useSyncExternalStore } from "react";
import type { Enquiry } from "./enquiry";

const KEY = "arbour-works-enquiry";
const never = () => () => {};

function read() {
  try {
    return window.sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** Keeps the visitor's answers for this tab, so a reload does not lose them. */
export function saveDraft(draft: Enquiry | null) {
  try {
    if (draft) window.sessionStorage.setItem(KEY, JSON.stringify(draft));
    else window.sessionStorage.removeItem(KEY);
  } catch {
    // Storage can be switched off. The form works without it.
  }
}

/** The answers saved earlier in this tab, if any. Empty on the server and before the page has hydrated. */
export function useSavedDraft(): Enquiry | undefined {
  const saved = useSyncExternalStore(never, read, () => null);
  return saved ? (JSON.parse(saved) as Enquiry) : undefined;
}
