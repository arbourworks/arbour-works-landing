"use client";

import { useSyncExternalStore } from "react";
import { type Enquiry, readEnquiry } from "./enquiry";

const KEY = "arbour-works-enquiry";
const never = () => () => {};

/** What was saved when the page loaded. Read once, so later saves do not change it under the form. */
let onLoad: Enquiry | null | undefined;

/** A saved draft comes back through the same reading as the form, so whatever was stored ends up a well-formed enquiry. */
function restore(saved: string) {
  const form = new FormData();
  for (const [name, answer] of Object.entries<unknown>(JSON.parse(saved))) {
    for (const value of [answer].flat()) {
      if (typeof value === "string") form.append(name, value);
    }
  }
  return readEnquiry(form);
}

function read() {
  if (onLoad !== undefined) return onLoad;
  try {
    const saved = window.sessionStorage.getItem(KEY);
    onLoad = saved ? restore(saved) : null;
  } catch {
    // Storage can be switched off, and what is in it can be unreadable. Either way there is no draft.
    onLoad = null;
  }
  return onLoad;
}

/** Keeps the visitor's answers for this tab, so a reload does not lose them. Pass null once they are sent. */
export function saveDraft(draft: Enquiry | null) {
  // A sent enquiry leaves nothing to restore, in storage or in what was read at load.
  if (!draft) onLoad = null;
  try {
    if (draft) window.sessionStorage.setItem(KEY, JSON.stringify(draft));
    else window.sessionStorage.removeItem(KEY);
  } catch {
    // Storage can be switched off. The form works without it.
  }
}

/** The answers saved in this tab before the page loaded, if any. Empty on the server and until the page has hydrated. */
export const useSavedDraft = () => useSyncExternalStore(never, read, () => null) ?? undefined;
