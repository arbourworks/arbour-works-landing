import { SERVICES } from "@/content/services";
import { SITE } from "@/content/site";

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

/** How far through the enquiry a step is, from 0 at the first. The enquiry is sent at 1. */
export const momentOf = (step: Step) => STEPS.indexOf(step) / STEPS.length;

type Rule = {
  step: Step;
  /** Who is asked. Leave out when everyone is. */
  askedOf?: (need: string) => boolean;
  /** What to say when a required answer is missing. Leave out for an optional answer. */
  missing?: string;
  /** Limits `missing` to some visitors. Leave out when everyone must answer. */
  requiredFor?: (need: string) => boolean;
};

/** A question answered by picking. `several` allows more than one answer. */
type ChoiceRule = Rule & { choices: readonly Choice[]; several?: true };
/** A question answered by typing. `multiline` lets the answer run over several lines. */
type TextRule = Rule & {
  /** The longest answer accepted. */
  max: number;
  multiline?: true;
  /** The form an answer must take, and what to say when it does not. */
  shape?: { test: RegExp; message: string };
};

/** Every answer has exactly one rule, listed in the order the form asks. The compiler checks none is missing. */
export const RULES = {
  need: { step: "need", missing: "Pick the closest one.", choices: NEEDS },
  timing: { step: "timing", askedOf: isProject, missing: "Pick the closest one.", choices: TIMINGS },
  role: { step: "role", askedOf: isProject, missing: "Pick the closest one.", choices: ROLES },
  message: {
    step: "job",
    max: 5000,
    multiline: true,
    missing: "Add your question.",
    requiredFor: (need) => !isProject(need),
  },
  tools: { step: "job", askedOf: isProject, choices: TOOLS, several: true },
  name: { step: "contact", max: 120, missing: "Add your name." },
  email: {
    step: "contact",
    max: 254,
    missing: "Add an email address we can reply to.",
    // One @ and a domain of two or more parts, with no punctuation that would break a reply header.
    shape: {
      test: /^[^\s@,;:<>"()[\]\\]+@[^\s@.,;:<>"()[\]\\/]+(\.[^\s@.,;:<>"()[\]\\/]+)+$/,
      message: "That email address doesn’t look right.",
    },
  },
  company: { step: "contact", max: 160 },
  phone: { step: "contact", max: 40 },
} satisfies Record<keyof Enquiry, ChoiceRule | TextRule>;
const FIELDS = Object.keys(RULES) as (keyof Enquiry)[];

/** The answers that are picked from choices, and the ones that are typed. */
export type PickedField = { [K in keyof Enquiry]: (typeof RULES)[K] extends ChoiceRule ? K : never }[keyof Enquiry];
export type TypedField = Exclude<keyof Enquiry, PickedField>;

export const isPicked = (field: keyof Enquiry): field is PickedField => "choices" in RULES[field];

const isAsked = (rule: Rule, need: string) => rule.askedOf?.(need) ?? true;

/** Whether a visitor with this need has to give this answer. */
export const mustAnswer = (rule: Rule, need: string) =>
  rule.missing !== undefined && isAsked(rule, need) && (rule.requiredFor?.(need) ?? true);

/** The answers a visitor is asked for on a step, in the order the form asks. */
export const fieldsOn = (step: Step, need: string) =>
  FIELDS.filter((field) => RULES[field].step === step && isAsked(RULES[field], need));

/** The steps a visitor is asked, given what they need: every step that has a question for them. */
export const stepsFor = (need: string): readonly Step[] => STEPS.filter((step) => fieldsOn(step, need).length > 0);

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
    // A choice ticked twice counts once.
    tools: [...new Set(form.getAll("tools").filter((value) => typeof value === "string"))],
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
    return given.every((value) => allowed.includes(value)) ? undefined : "Pick from the list.";
  }
  if (given.some((value) => value.length > rule.max)) {
    return `Keep this under ${rule.max.toLocaleString(SITE.language)} characters.`;
  }
  if (rule.shape && !given.every((value) => rule.shape?.test.test(value))) return rule.shape.message;
  return undefined;
}

/**
 * The problems with an enquiry, by field. Empty when it is ready to send.
 * Pass `only` to check the answers of a single step. An answer nobody asked
 * this visitor for may be left out, but one that arrives is checked like any other.
 */
export function checkEnquiry(enquiry: Enquiry, only?: Step): EnquiryErrors {
  const errors: EnquiryErrors = {};

  for (const field of FIELDS) {
    const rule = RULES[field];
    if (only && rule.step !== only) continue;
    const problem = problemWith(rule, enquiry[field], enquiry.need);
    if (problem) errors[field] = problem;
  }
  return errors;
}

/** Where the first step with a problem sits among the steps this visitor is asked. The first step when there is none. */
export function firstStepWithProblem(errors: EnquiryErrors, need: string) {
  const step = stepsFor(need).findIndex((name) => FIELDS.some((field) => errors[field] && RULES[field].step === name));
  return Math.max(step, 0);
}

const labelOf = (choices: readonly Choice[], value: string) =>
  choices.find((choice) => choice.value === value)?.label ?? "Not given";

/** What the email calls each answer. The message has no label: it closes the email. */
const EMAIL_LABEL = {
  need: "Need",
  timing: "Start",
  role: "Decision",
  tools: "Uses now",
  name: "Name",
  email: "Email",
  company: "Company",
  phone: "Phone",
} satisfies Record<Exclude<keyof Enquiry, "message">, string>;

/**
 * The enquiry as the plain-text email the studio receives: what the visitor
 * was asked about the job, then how to reach them, then their message.
 */
export function enquiryAsText(enquiry: Enquiry) {
  const lines = (steps: readonly Step[]) =>
    steps
      .flatMap((step) => fieldsOn(step, enquiry.need))
      .flatMap((field) => {
        if (field === "message") return [];
        const rule = RULES[field];
        const given = [enquiry[field]].flat().filter(Boolean);
        const said = "choices" in rule ? given.map((value) => labelOf(rule.choices, value)) : given;
        return [`${EMAIL_LABEL[field]}: ${said.join(", ") || "Not given"}`];
      });

  return [
    ...lines(STEPS.filter((step) => step !== "contact")),
    "",
    ...lines(["contact"]),
    "",
    enquiry.message || "No message.",
  ].join("\n");
}
