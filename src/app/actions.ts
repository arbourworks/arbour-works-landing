"use server";

import { checkEnquiry, type EnquiryState, readEnquiry } from "@/lib/enquiry";
import { sendEnquiry } from "@/lib/sendEnquiry";

/** A field people never see. Only a bot fills it in, and a bot gets a quiet "sent". */
const TRAP_FIELD = "website";

export async function submitEnquiry(_previous: EnquiryState, form: FormData): Promise<EnquiryState> {
  if (form.get(TRAP_FIELD)) return { status: "sent" };

  const draft = readEnquiry(form);
  const errors = checkEnquiry(draft);
  if (Object.keys(errors).length > 0) return { status: "invalid", draft, errors };

  return (await sendEnquiry(draft)) ? { status: "sent" } : { status: "failed", draft };
}
