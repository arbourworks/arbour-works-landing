import { type Enquiry, enquiryAsText } from "./enquiry";

const RESEND_API = "https://api.resend.com";
const TIMEOUT_MS = 10_000;

/**
 * Emails an enquiry to the studio through Resend.
 * Needs RESEND_API_KEY, ENQUIRY_TO and ENQUIRY_FROM in the environment.
 * RESEND_API_URL is for testing only: it sends the email, and the key, to a stand-in host.
 * Returns whether the email was accepted. The reason for a failure is logged.
 */
export async function sendEnquiry(enquiry: Enquiry) {
  const { RESEND_API_KEY, ENQUIRY_TO, ENQUIRY_FROM, RESEND_API_URL = RESEND_API } = process.env;
  if (!RESEND_API_KEY || !ENQUIRY_TO || !ENQUIRY_FROM) {
    console.error("Enquiry not sent: set RESEND_API_KEY, ENQUIRY_TO and ENQUIRY_FROM.");
    return false;
  }

  try {
    const response = await fetch(`${RESEND_API_URL}/emails`, {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: ENQUIRY_FROM,
        to: [ENQUIRY_TO],
        reply_to: enquiry.email,
        subject: `Enquiry from ${enquiry.name}`,
        text: enquiryAsText(enquiry),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) console.error(`Enquiry not sent: Resend answered ${response.status}.`, await response.text());
    return response.ok;
  } catch (error) {
    console.error("Enquiry not sent: Resend could not be reached.", error);
    return false;
  }
}
