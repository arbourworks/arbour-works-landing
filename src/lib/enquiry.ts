/**
 * The enquiry: what the funnel asks, in what order, and what counts as a
 * complete answer. The form, the server and the email all read this one
 * description.
 */

type Choice = { value: string; label: string };

/** What the visitor needs, worded the way the home page words the six services. */
export const NEEDS = [
  { value: "integration", label: "Connect the tools we already use" },
  { value: "automation", label: "Automate quoting or approvals" },
  { value: "portal", label: "A portal for our customers" },
  { value: "orders", label: "Take order entry off our team" },
  { value: "brand", label: "Bring our brand up to date" },
  { value: "saas", label: "Build and launch a software product" },
  { value: "other", label: "Something else" },
  { value: "question", label: "I just have a question" },
] as const satisfies readonly Choice[];

/** A plain question is not a project, so it skips the questions about one and is not offered a call. */
const QUESTION = "question";
export const isProject = (need: string) => need !== QUESTION;

export const TOOLS = [
  { value: "spreadsheets", label: "Spreadsheets" },
  { value: "accounting", label: "Xero or MYOB" },
  { value: "crm", label: "A CRM" },
  { value: "erp", label: "An ERP" },
  { value: "email", label: "Email" },
  { value: "nothing", label: "Nothing yet" },
] as const satisfies readonly Choice[];

export const TIMINGS = [
  { value: "month", label: "Within a month" },
  { value: "quarter", label: "In 1 to 3 months" },
  { value: "later", label: "Later on" },
  { value: "looking", label: "Just looking for now" },
] as const satisfies readonly Choice[];

export const ROLES = [
  { value: "decide", label: "I make the call" },
  { value: "part", label: "I’m part of the decision" },
  { value: "scout", label: "I’m looking into it for someone else" },
] as const satisfies readonly Choice[];

export type Enquiry = {
  need: string;
  message: string;
  tools: string[];
  timing: string;
  role: string;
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
  name: keyof Enquiry;
  step: Step;
  /** The longest answer accepted. */
  max: number;
  /** What to say when a required answer is missing. Leave out for an optional answer. */
  missing?: string;
  /** The answers allowed, when it is a choice. */
  choices?: readonly Choice[];
  /** A message may run over several lines. Everything else is one line. */
  multiline?: boolean;
};

export const RULES: readonly Rule[] = [
  { name: "need", step: "need", max: 40, missing: "Pick the closest one.", choices: NEEDS },
  { name: "timing", step: "timing", max: 40, missing: "Pick the closest one.", choices: TIMINGS },
  { name: "role", step: "role", max: 40, missing: "Pick the closest one.", choices: ROLES },
  { name: "message", step: "job", max: 5000, multiline: true },
  { name: "tools", step: "job", max: 40, choices: TOOLS },
  { name: "name", step: "contact", max: 120, missing: "Add your name." },
  { name: "email", step: "contact", max: 254, missing: "Add an email address we can reply to." },
  { name: "company", step: "contact", max: 160 },
  { name: "phone", step: "contact", max: 40 },
];

export const ruleFor = (name: keyof Enquiry) => {
  const rule = RULES.find((candidate) => candidate.name === name);
  if (!rule) throw new Error(`No rule for the enquiry field "${name}"`);
  return rule;
};

/** A field people never see. Only a bot fills it in. */
export const TRAP_FIELD = "website";

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

/** Where the enquiry is up to. The draft comes back whenever the visitor needs to try again. */
export type EnquiryState =
  | { status: "idle" }
  | { status: "sent"; enquiry: Enquiry }
  | { status: "invalid"; draft: Enquiry; errors: EnquiryErrors }
  | { status: "failed"; draft: Enquiry };

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    message: text("message"),
    tools: form.getAll("tools").filter((value) => typeof value === "string"),
    timing: line("timing"),
    role: line("role"),
    name: line("name"),
    email: line("email"),
    company: line("company"),
    phone: line("phone"),
  };
}

/**
 * The problems with an enquiry, by field. Empty when it is ready to send.
 * Pass `only` to check the answers of a single step.
 */
export function checkEnquiry(enquiry: Enquiry, only?: Step): EnquiryErrors {
  const asked = stepsFor(enquiry.need);
  const errors: EnquiryErrors = {};

  for (const { name, step, max, missing, choices } of RULES) {
    if (!asked.includes(step) || (only && step !== only)) continue;

    const answers = [enquiry[name]].flat();
    const given = answers.filter(Boolean);
    const allowed = choices?.map((choice) => choice.value);

    if (missing && given.length === 0) errors[name] = missing;
    else if (allowed && given.some((answer) => !allowed.includes(answer))) errors[name] = "Pick from the list.";
    else if (given.some((answer) => answer.length > max)) {
      errors[name] = `Keep this under ${max.toLocaleString("en-AU")} characters.`;
    }
  }

  // Two answers have a rule of their own.
  if (!errors.email && (!only || only === "contact") && !EMAIL_SHAPE.test(enquiry.email)) {
    errors.email = "That email address doesn’t look right.";
  }
  if (!isProject(enquiry.need) && (!only || only === "job") && !enquiry.message) {
    errors.message = "Add your question.";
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
