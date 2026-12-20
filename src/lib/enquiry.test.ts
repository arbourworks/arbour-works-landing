import { describe, expect, it } from "vitest";
import { checkEnquiry, readEnquiry } from "./enquiry";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};

const complete = { name: "Sam Okafor", email: "sam@example.com", company: "", message: "We re-key every order." };

describe("readEnquiry", () => {
  it("trims every field and treats a missing one as empty", () => {
    expect(readEnquiry(form({ name: "  Sam  ", email: " sam@example.com " }))).toEqual({
      name: "Sam",
      email: "sam@example.com",
      company: "",
      message: "",
    });
  });

  it("keeps line breaks in the message and removes them everywhere else", () => {
    const enquiry = readEnquiry(form({ name: "Sam\r\nBcc: someone@example.com", message: "Line one\nLine two" }));
    expect(enquiry.name).toBe("Sam Bcc: someone@example.com");
    expect(enquiry.message).toBe("Line one\nLine two");
  });
});

describe("checkEnquiry", () => {
  it("passes a complete enquiry, with or without a company", () => {
    expect(checkEnquiry(complete)).toEqual({});
    expect(checkEnquiry({ ...complete, company: "Okafor Joinery" })).toEqual({});
  });

  it("asks for each required field that is missing", () => {
    expect(Object.keys(checkEnquiry({ name: "", email: "", company: "", message: "" }))).toEqual([
      "name",
      "email",
      "message",
    ]);
  });

  it("rejects an address that is not shaped like an email", () => {
    expect(checkEnquiry({ ...complete, email: "sam@example" }).email).toBe("That email address doesn’t look right.");
  });

  it("limits how long a field can be", () => {
    expect(checkEnquiry({ ...complete, message: "x".repeat(5001) }).message).toBe("Keep this under 5,000 characters.");
  });
});
