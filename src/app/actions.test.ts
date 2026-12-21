import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { EnquiryState } from "@/lib/enquiry";
import { submitEnquiry } from "./actions";

const IDLE: EnquiryState = { status: "idle" };

const enquiry = (extra: Record<string, string> = {}) => {
  const data = new FormData();
  const fields = {
    need: "orders",
    message: "We key about forty purchase orders a day.",
    timing: "quarter",
    role: "decide",
    name: "Sam Okafor",
    email: "sam@example.com",
    ...extra,
  };
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};

const fetchMock = vi.fn();

function fieldResponse() {
  const labels = ["Service", "Company", "Message", "Preferred start", "Decision role", "Current tools"];
  return Response.json({
    fields: [
      ...labels.map((label, i) => ({ id: `f${i}`, label, archivedAt: null })),
      { id: "source", templateKey: "lead_source", options: [{ id: "web", label: "Website" }] },
    ],
  });
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("ARBOUR_API_KEY", "test_key");
  vi.stubEnv("ARBOUR_PIPELINE_ID", "studio");
  vi.stubEnv("ARBOUR_ASSIGNEE_ID", "owner");
  fetchMock.mockImplementation((url: string) => {
    if (url.endsWith("/pipeline-items")) return Response.json({ id: "item" }, { status: 201 });
    return fieldResponse();
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe("submitEnquiry", () => {
  it("creates an Arbour enquiry and contact together with the visitor’s answers", async () => {
    const data = enquiry({ company: "Sam’s Joinery", phone: "0400 000 000" });
    data.append("tools", "erp");
    data.append("tools", "email");
    expect(await submitEnquiry(IDLE, data)).toMatchObject({ status: "sent", enquiry: { need: "orders" } });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.usearbour.com/v1/pipeline-fields?pipelineId=studio");
    const [url, request] = fetchMock.mock.calls[1];
    expect(url).toBe("https://api.usearbour.com/v1/pipeline-items");
    expect(request.method).toBe("POST");
    expect(request.headers.Authorization).toBe("Bearer test_key");
    expect(JSON.parse(request.body)).toEqual({
      type: "enquiry",
      pipelineId: "studio",
      assigneeMembershipIds: ["owner"],
      title: "Sam’s Joinery / Take order entry off our team",
      startDate: null,
      endDate: null,
      primaryContact: {
        kind: "new", firstName: "Sam", lastName: "Okafor", email: "sam@example.com", phone: "0400 000 000",
      },
      fields: {
        f0: "Take order entry off our team",
        f1: "Sam’s Joinery",
        f2: "We key about forty purchase orders a day.",
        f3: "In 1 to 3 months",
        f4: "I make the call",
        f5: "An ERP, Email",
        source: "web",
      },
    });
  });

  it("omits project answers for a question and supports a single name and an international domain", async () => {
    const data = enquiry({ need: "question", name: "Sam", email: "sam@münchen.de", message: "Can we talk?" });
    expect(await submitEnquiry(IDLE, data)).toMatchObject({ status: "sent" });
    const body = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(body.primaryContact).toEqual({ kind: "new", firstName: "Sam", lastName: "-", email: "sam@xn--mnchen-3ya.de" });
    expect(body.fields).toEqual({ f0: "I just have a question", f2: "Can we talk?", source: "web" });
  });

  it("leaves enquiries unassigned when no team member is configured", async () => {
    vi.stubEnv("ARBOUR_ASSIGNEE_ID", "");
    await submitEnquiry(IDLE, enquiry());
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).not.toHaveProperty("assigneeMembershipIds");
  });

  it("reuses a key for an identical retry and changes it when the message changes", async () => {
    for (const message of ["Original", "Original", "Changed"]) await submitEnquiry(IDLE, enquiry({ message }));
    const key = (i: number) => fetchMock.mock.calls[i][1].headers["Idempotency-Key"];
    expect(key(1)).toMatch(/^[a-f0-9]{64}$/);
    expect(key(3)).toBe(key(1));
    expect(key(5)).not.toBe(key(1));
  });

  it("keeps the draft if a workflow field is missing", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ fields: [] }));
    expect(await submitEnquiry(IDLE, enquiry())).toMatchObject({ status: "failed" });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("sends nothing and returns the draft when an answer is missing", async () => {
    const state = await submitEnquiry(IDLE, enquiry({ email: "" }));
    expect(state).toMatchObject({ status: "invalid", errors: { email: "Add an email address we can reply to." } });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("tells a bot it was sent, and sends nothing", async () => {
    expect(await submitEnquiry(IDLE, enquiry({ website: "https://spam.example" }))).toMatchObject({ status: "sent" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps the draft when Arbour refuses the message", async () => {
    fetchMock.mockResolvedValueOnce(fieldResponse());
    fetchMock.mockResolvedValueOnce(new Response("Private data", { status: 422 }));
    expect(await submitEnquiry(IDLE, enquiry())).toMatchObject({ status: "failed", draft: { name: "Sam Okafor" } });
  });

  it("keeps the draft if the API returns no record ID", async () => {
    fetchMock.mockResolvedValueOnce(fieldResponse()).mockResolvedValueOnce(Response.json({}, { status: 201 }));
    expect(await submitEnquiry(IDLE, enquiry())).toMatchObject({ status: "failed" });
  });

  it("keeps the draft when Arbour cannot be reached", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    expect(await submitEnquiry(IDLE, enquiry())).toMatchObject({ status: "failed", draft: { name: "Sam Okafor" } });
  });

  it("keeps the draft when Arbour is not configured", async () => {
    vi.stubEnv("ARBOUR_API_KEY", "");
    expect(await submitEnquiry(IDLE, enquiry())).toMatchObject({ status: "failed" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
