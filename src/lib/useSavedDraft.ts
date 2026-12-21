"use client";

import { useState, useSyncExternalStore } from "react";
import { type Enquiry, readEnquiry } from "./enquiry";

const KEY = "arbour-works-enquiry";
const never = () => () => {};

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

function readStored() {
  try {
    const saved = window.sessionStorage.getItem(KEY);
    return saved ? restore(saved) : null;
  } catch {
    // Storage can be switched off, and what is in it can be unreadable. Either way there is no draft.
    return null;
  }
}

/**
 * Reads the saved draft on its first call and gives that answer from then on,
 * so later saves do not change it under the form.
 */
export function draftReader() {
  let read: Enquiry | null | undefined;
  return () => (read === undefined ? (read = readStored()) : read);
}

/** Keeps the visitor's answers for this tab, so a reload does not lose them. Pass null once they are sent. */
export function saveDraft(draft: Enquiry | null) {
  try {
    if (draft) window.sessionStorage.setItem(KEY, JSON.stringify(draft));
    else window.sessionStorage.removeItem(KEY);
  } catch {
    // Storage can be switched off. The form works without it.
  }
}

/**
 * The answers saved in this tab when the form mounted, if any. Empty on the
 * server and until the page has hydrated. Each form has its own reader: Next
 * keeps only the last three pages alive, and a form mounted afresh after that
 * must read what is saved now, not what an earlier form read.
 */
export function useSavedDraft() {
  const [read] = useState(draftReader);
  return useSyncExternalStore(never, read, () => null) ?? undefined;
}
