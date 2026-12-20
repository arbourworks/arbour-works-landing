/** What the contact form collects. */
export type Enquiry = { name: string; email: string; company: string; message: string };

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

/** Where the form is up to. The draft comes back whenever the visitor needs to try again. */
export type EnquiryState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "invalid"; draft: Enquiry; errors: EnquiryErrors }
  | { status: "failed"; draft: Enquiry };

const LONGEST = { name: 120, email: 254, company: 160, message: 5000 } as const;
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Reads the form. One-line fields lose their line breaks, so none can reach an email header. */
export function readEnquiry(form: FormData): Enquiry {
  const text = (name: keyof Enquiry) => {
    const value = form.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const line = (name: keyof Enquiry) => text(name).replace(/\s+/g, " ");

  return { name: line("name"), email: line("email"), company: line("company"), message: text("message") };
}

/** The problems with an enquiry, by field. Empty when it is ready to send. */
export function checkEnquiry(enquiry: Enquiry): EnquiryErrors {
  const errors: EnquiryErrors = {};

  if (!enquiry.name) errors.name = "Add your name.";
  if (!enquiry.email) errors.email = "Add an email address we can reply to.";
  else if (!EMAIL_SHAPE.test(enquiry.email)) errors.email = "That email address doesn’t look right.";
  if (!enquiry.message) errors.message = "Tell us a little about the job.";

  for (const field of Object.keys(LONGEST) as (keyof Enquiry)[]) {
    if (enquiry[field].length > LONGEST[field]) {
      errors[field] = `Keep this under ${LONGEST[field].toLocaleString("en-AU")} characters.`;
    }
  }
  return errors;
}
