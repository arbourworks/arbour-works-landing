"use server";

import { checkEnquiry, type EnquiryState, readEnquiry, TRAP_FIELD } from "@/lib/enquiry";
import { sendEnquiry } from "@/lib/sendEnquiry";

export async function submitEnquiry(_previous: EnquiryState, form: FormData): Promise<EnquiryState> {
  const draft = readEnquiry(form);
  // A bot that fills the trap field gets a quiet "sent" and nothing reaches Arbour.
  if (form.get(TRAP_FIELD)) return { status: "sent", enquiry: draft };

  const errors = checkEnquiry(draft);
  if (Object.keys(errors).length > 0) return { status: "invalid", draft, errors };

  return (await sendEnquiry(draft)) ? { status: "sent", enquiry: draft } : { status: "failed", draft };
}
