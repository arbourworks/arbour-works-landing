import { createHash } from "node:crypto";
import { domainToASCII } from "node:url";
import { choiceLabel, type Enquiry, isProject } from "./enquiry";

const API = "https://api.usearbour.com/v1";

type Option = { id: string; label: string; archivedAt: string | null };
type Field = Option & { templateKey: string | null; options: Option[] };

function enquiryFields(enquiry: Enquiry, fields: Field[]) {
  const answers = {
    Service: choiceLabel("need", enquiry.need),
    Company: enquiry.company,
    Message: enquiry.message,
    ...(isProject(enquiry.need) && {
      "Preferred start": choiceLabel("timing", enquiry.timing),
      "Decision role": choiceLabel("role", enquiry.role),
      "Current tools": enquiry.tools.map((tool) => choiceLabel("tools", tool)).join(", "),
    }),
  };
  const values: Record<string, string> = {};
  for (const [label, value] of Object.entries(answers)) {
    if (!value) continue;
    const field = fields.find((field) => !field.archivedAt && field.label === label);
    // A renamed or archived field must never silently drop an answer.
    if (!field) throw new Error("Missing Arbour field");
    values[field.id] = value;
  }
  const source = fields.find((field) => !field.archivedAt && field.templateKey === "lead_source");
  const website = source?.options.find((option) => !option.archivedAt && option.label === "Website");
  if (source && website) values[source.id] = website.id;
  return values;
}

export async function sendEnquiry(enquiry: Enquiry) {
  const { ARBOUR_API_KEY, ARBOUR_PIPELINE_ID, ARBOUR_ASSIGNEE_ID } = process.env;
  if (!ARBOUR_API_KEY || !ARBOUR_PIPELINE_ID) {
    console.error("Enquiry not sent. Set ARBOUR_API_KEY and ARBOUR_PIPELINE_ID.");
    return false;
  }

  const headers = { Authorization: `Bearer ${ARBOUR_API_KEY}` };
  const signal = AbortSignal.timeout(10_000);
  try {
    const schema = await fetch(`${API}/pipeline-fields?pipelineId=${encodeURIComponent(ARBOUR_PIPELINE_ID)}`, {
      headers,
      signal,
      redirect: "error",
    });
    if (!schema.ok) {
      console.error("Arbour field lookup failed.", schema.status);
      return false;
    }
    const { fields } = await schema.json();
    const [firstName, ...surname] = enquiry.name.split(" ");
    const [local, domain] = enquiry.email.split("@");
    const body = JSON.stringify({
      type: "enquiry",
      pipelineId: ARBOUR_PIPELINE_ID,
      assigneeMembershipIds: ARBOUR_ASSIGNEE_ID ? [ARBOUR_ASSIGNEE_ID] : undefined,
      title: `${enquiry.company || enquiry.name} / ${choiceLabel("need", enquiry.need)}`,
      startDate: null,
      endDate: null,
      primaryContact: {
        kind: "new",
        firstName,
        // Arbour requires a surname even when the visitor only gives one name.
        lastName: surname.join(" ") || "-",
        email: `${local}@${domainToASCII(domain)}`,
        phone: enquiry.phone || undefined,
      },
      fields: enquiryFields(enquiry, fields),
    });
    const response = await fetch(`${API}/pipeline-items`, {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
        // Arbour replays the original creation for identical retries within 24 hours.
        "Idempotency-Key": createHash("sha256").update(body).digest("hex"),
      },
      body,
      signal,
      redirect: "error",
    });
    if (response.status === 201 && (await response.json()).id) return true;
    console.error("Arbour did not confirm the enquiry.", response.status);
  } catch {
    console.error("Could not send the enquiry. Check the Arbour connection and workflow fields.");
  }
  return false;
}
