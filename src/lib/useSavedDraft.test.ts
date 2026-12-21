import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Enquiry } from "./enquiry";
import { draftReader, saveDraft } from "./useSavedDraft";

const answers = (message: string): Enquiry => ({
  need: "orders",
  timing: "month",
  role: "decide",
  message,
  tools: ["email"],
  name: "",
  email: "",
  company: "",
  phone: "",
});

beforeEach(() => {
  const stored = new Map<string, string>();
  vi.stubGlobal("window", {
    sessionStorage: {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => stored.set(key, value),
      removeItem: (key: string) => stored.delete(key),
    },
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

it("gives a form what was saved when it first read, and a form mounted later the latest save", () => {
  saveDraft(answers("Before the form mounted"));
  const first = draftReader();
  expect(first()?.message).toBe("Before the form mounted");

  saveDraft(answers("Typed into the form"));
  expect(first()?.message).toBe("Before the form mounted");
  expect(draftReader()()).toEqual(answers("Typed into the form"));
});

it("gives a form mounted after a sent enquiry nothing to restore", () => {
  saveDraft(answers("Sent"));
  saveDraft(null);
  expect(draftReader()()).toBeNull();
});

it("remembers that there was no draft, rather than reading again", () => {
  const read = draftReader();
  expect(read()).toBeNull();
  saveDraft(answers("Saved after the form mounted"));
  expect(read()).toBeNull();
});
