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

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("RESEND_API_KEY", "test_key");
  vi.stubEnv("ENQUIRY_TO", "studio@example.com");
  vi.stubEnv("ENQUIRY_FROM", "Arbour Works <enquiries@example.com>");
  fetchMock.mockResolvedValue({ ok: true, status: 200 });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe("submitEnquiry", () => {
  it("emails a complete enquiry to the studio, with the visitor as the reply address", async () => {
    expect(await submitEnquiry(IDLE, enquiry())).toMatchObject({ status: "sent", enquiry: { need: "orders" } });

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, request] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.resend.com/emails");
    expect(request.headers.Authorization).toBe("Bearer test_key");
    expect(JSON.parse(request.body)).toMatchObject({
      from: "Arbour Works <enquiries@example.com>",
      to: ["studio@example.com"],
      reply_to: "sam@example.com",
      subject: "Enquiry from Sam Okafor",
    });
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

  it("keeps the draft when the email service refuses the message", async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500, text: async () => "The service is down." });
    expect(await submitEnquiry(IDLE, enquiry())).toMatchObject({ status: "failed", draft: { name: "Sam Okafor" } });
  });

  it("keeps the draft when the email service cannot be reached", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    expect(await submitEnquiry(IDLE, enquiry())).toMatchObject({ status: "failed", draft: { name: "Sam Okafor" } });
  });

  it("keeps the draft when the email service is not configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect(await submitEnquiry(IDLE, enquiry())).toMatchObject({ status: "failed" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
