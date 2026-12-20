import { SERVICES } from "@/content/services";

/**
 * The enquiry: what the funnel asks, in what order, and what counts as a
 * complete answer. The form, the server and the email all read this one
 * description.
 */

type Choice = { value: string; label: string };

/** A plain question is not a project, so it skips the questions about one and is not offered a call. */
const QUESTION = "question";
export const isProject = (need: string) => need !== QUESTION;

/** What the visitor needs: one of the six services, something else, or just a question. */
const NEEDS: readonly Choice[] = [
  ...SERVICES.map((service) => ({ value: service.id, label: service.need })),
  { value: "other", label: "Something else" },
  { value: QUESTION, label: "I just have a question" },
];

const TIMINGS: readonly Choice[] = [
  { value: "month", label: "Within a month" },
  { value: "quarter", label: "In 1 to 3 months" },
  { value: "later", label: "Later on" },
  { value: "looking", label: "Just looking for now" },
];

const ROLES: readonly Choice[] = [
  { value: "decide", label: "I make the call" },
  { value: "part", label: "I’m part of the decision" },
  { value: "scout", label: "I’m looking into it for someone else" },
];

const TOOLS: readonly Choice[] = [
  { value: "spreadsheets", label: "Spreadsheets" },
  { value: "accounting", label: "Xero or MYOB" },
  { value: "crm", label: "A CRM" },
  { value: "erp", label: "An ERP" },
  { value: "email", label: "Email" },
  { value: "nothing", label: "Nothing yet" },
];

export type Enquiry = {
  need: string;
  timing: string;
  role: string;
  message: string;
  tools: string[];
  name: string;
  email: string;
  company: string;
  phone: string;
};

/**
 * The steps, easiest first: three taps, then the one answer that takes
 * typing, then contact details last.
 */
export const STEPS = ["need", "timing", "role", "job", "contact"] as const;
export type Step = (typeof STEPS)[number];

const QUESTION_STEPS: readonly Step[] = ["need", "job", "contact"];

/** The steps a visitor is asked, given what they need. */
export const stepsFor = (need: string): readonly Step[] => (isProject(need) ? STEPS : QUESTION_STEPS);

type Rule = {
  step: Step;
  /** The longest answer accepted. */
  max: number;
  /** What to say when a required answer is missing. Leave out for an optional answer. */
  missing?: string;
  /** Limits `missing` to some visitors. Leave out when everyone must answer. */
  requiredFor?: (need: string) => boolean;
  /** The form an answer must take, and what to say when it does not. */
  shape?: { test: RegExp; message: string };
};

/** A question answered by picking. `several` allows more than one answer. */
type ChoiceRule = Rule & { choices: readonly Choice[]; several?: boolean };
/** A question answered by typing. `multiline` lets the answer run over several lines. */
type TextRule = Rule & { multiline?: boolean };

export const CHOICE_RULES = {
  need: { step: "need", max: 40, missing: "Pick the closest one.", choices: NEEDS },
  timing: { step: "timing", max: 40, missing: "Pick the closest one.", choices: TIMINGS },
  role: { step: "role", max: 40, missing: "Pick the closest one.", choices: ROLES },
  tools: { step: "job", max: 40, choices: TOOLS, several: true },
} satisfies Partial<Record<keyof Enquiry, ChoiceRule>>;

export const TEXT_RULES = {
  message: {
    step: "job",
    max: 5000,
    multiline: true,
    missing: "Add your question.",
    requiredFor: (need) => !isProject(need),
  },
  name: { step: "contact", max: 120, missing: "Add your name." },
  email: {
    step: "contact",
    max: 254,
    missing: "Add an email address we can reply to.",
    shape: { test: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "That email address doesn’t look right." },
  },
  company: { step: "contact", max: 160 },
  phone: { step: "contact", max: 40 },
} satisfies Partial<Record<keyof Enquiry, TextRule>>;

/** Every answer has exactly one rule. The compiler checks none is missing. */
const RULES: Record<keyof Enquiry, ChoiceRule | TextRule> = { ...CHOICE_RULES, ...TEXT_RULES };

/** Whether a visitor with this need has to give this answer. */
export const mustAnswer = (rule: Rule, need: string) =>
  rule.missing !== undefined && (rule.requiredFor?.(need) ?? true);

/** A field people never see. Only a bot fills it in. */
export const TRAP_FIELD = "website";

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

/** Where the enquiry is up to. The draft comes back whenever the visitor needs to try again. */
export type EnquiryState =
  | { status: "idle" }
  | { status: "sent"; enquiry: Enquiry }
  | { status: "invalid"; draft: Enquiry; errors: EnquiryErrors }
  | { status: "failed"; draft: Enquiry };

/**
 * Reads the form. Line endings become plain new lines, and one-line answers
 * lose their line breaks, so none can reach an email header.
 */
export function readEnquiry(form: FormData): Enquiry {
  const text = (name: keyof Enquiry) => {
    const value = form.get(name);
    return typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : "";
  };
  const line = (name: keyof Enquiry) => text(name).replace(/\s+/g, " ");

  return {
    need: line("need"),
    timing: line("timing"),
    role: line("role"),
    message: text("message"),
    tools: form.getAll("tools").filter((value) => typeof value === "string"),
    name: line("name"),
    email: line("email"),
    company: line("company"),
    phone: line("phone"),
  };
}

/** What is wrong with one answer, if anything. */
function problemWith(rule: ChoiceRule | TextRule, answer: string | string[], need: string) {
  const given = [answer].flat().filter(Boolean);
  if (given.length === 0) return mustAnswer(rule, need) ? rule.missing : undefined;

  if ("choices" in rule) {
    const allowed = rule.choices.map((choice) => choice.value);
    const offList = given.some((value) => !allowed.includes(value));
    if (offList || given.length > allowed.length) return "Pick from the list.";
  }
  if (given.some((value) => value.length > rule.max)) {
    return `Keep this under ${rule.max.toLocaleString("en-AU")} characters.`;
  }
  if (rule.shape && !given.every((value) => rule.shape?.test.test(value))) return rule.shape.message;
  return undefined;
}

/**
 * The problems with an enquiry, by field. Empty when it is ready to send.
 * Pass `only` to check the answers of a single step.
 */
export function checkEnquiry(enquiry: Enquiry, only?: Step): EnquiryErrors {
  const asked = stepsFor(enquiry.need);
  const errors: EnquiryErrors = {};

  for (const name of Object.keys(RULES) as (keyof Enquiry)[]) {
    const rule = RULES[name];
    if (!asked.includes(rule.step) || (only && rule.step !== only)) continue;
    const problem = problemWith(rule, enquiry[name], enquiry.need);
    if (problem) errors[name] = problem;
  }
  return errors;
}

const labelOf = (choices: readonly Choice[], value: string) =>
  choices.find((choice) => choice.value === value)?.label ?? "Not given";

/** The enquiry as the plain-text email the studio receives. */
export const enquiryAsText = (enquiry: Enquiry) =>
  [
    `Need: ${labelOf(NEEDS, enquiry.need)}`,
    `Start: ${labelOf(TIMINGS, enquiry.timing)}`,
    `Decision: ${labelOf(ROLES, enquiry.role)}`,
    `Uses now: ${enquiry.tools.map((tool) => labelOf(TOOLS, tool)).join(", ") || "Not given"}`,
    "",
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
    `Company: ${enquiry.company || "Not given"}`,
    `Phone: ${enquiry.phone || "Not given"}`,
    "",
    enquiry.message || "No message.",
  ].join("\n");
