"use client";

import { useSyncExternalStore } from "react";
import type { Enquiry } from "./enquiry";

const KEY = "arbour-works-enquiry";
const never = () => () => {};

/** What was saved when the page loaded. Read once, so later saves do not change it under the form. */
let onLoad: string | null | undefined;

function read() {
  if (onLoad !== undefined) return onLoad;
  try {
    onLoad = window.sessionStorage.getItem(KEY);
  } catch {
    onLoad = null;
  }
  return onLoad;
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

/** The answers saved in this tab before the page loaded, if any. Empty on the server and until the page has hydrated. */
export function useSavedDraft(): Enquiry | undefined {
  const saved = useSyncExternalStore(never, read, () => null);
  return saved ? (JSON.parse(saved) as Enquiry) : undefined;
}
