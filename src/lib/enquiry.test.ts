import { describe, expect, it } from "vitest";
import { SERVICES } from "@/content/services";
import { checkEnquiry, type Enquiry, enquiryAsText, readEnquiry, stepsFor } from "./enquiry";

const form = (fields: Record<string, string | string[]>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    for (const item of [value].flat()) data.append(name, item);
  }
  return data;
};

const project: Enquiry = {
  need: "orders",
  message: "We key about forty purchase orders a day.",
  tools: ["erp", "email"],
  timing: "quarter",
  role: "decide",
  name: "Sam Okafor",
  email: "sam@example.com",
  company: "",
  phone: "",
};

describe("readEnquiry", () => {
  it("trims every answer and treats a missing one as empty", () => {
    expect(readEnquiry(form({ name: "  Sam  ", email: " sam@example.com " }))).toMatchObject({
      name: "Sam",
      email: "sam@example.com",
      company: "",
      tools: [],
    });
  });

  it("keeps every tool that was ticked", () => {
    expect(readEnquiry(form({ tools: ["erp", "email"] })).tools).toEqual(["erp", "email"]);
  });

  it("keeps line breaks in the message as plain new lines, and removes them everywhere else", () => {
    const enquiry = readEnquiry(form({ name: "Sam\r\nBcc: someone@example.com", message: "Line one\r\nLine two" }));
    expect(enquiry.name).toBe("Sam Bcc: someone@example.com");
    expect(enquiry.message).toBe("Line one\nLine two");
  });
});

describe("checkEnquiry", () => {
  it("passes a complete project enquiry, with or without the optional answers", () => {
    expect(checkEnquiry(project)).toEqual({});
    expect(checkEnquiry({ ...project, tools: [], message: "", company: "Okafor Joinery", phone: "0400 000 000" })).toEqual({});
  });

  it("asks for each required answer that is missing", () => {
    const blank: Enquiry = { ...project, timing: "", role: "", name: "", email: "" };
    expect(Object.keys(checkEnquiry(blank))).toEqual(["timing", "role", "name", "email"]);
  });

  it("lets a project enquiry leave the message out", () => {
    expect(checkEnquiry({ ...project, message: "" })).toEqual({});
  });

  it("asks someone with a plain question for the question, and nothing about a project", () => {
    expect(stepsFor("question")).toEqual(["need", "job", "contact"]);
    expect(checkEnquiry({ ...project, need: "question", timing: "", role: "" })).toEqual({});
    expect(checkEnquiry({ ...project, need: "question", message: "" })).toEqual({ message: "Add your question." });
  });

  it("checks one step at a time when asked to", () => {
    const blank: Enquiry = { ...project, timing: "", name: "", email: "" };
    expect(checkEnquiry(blank, "timing")).toEqual({ timing: "Pick the closest one." });
    expect(Object.keys(checkEnquiry(blank, "contact"))).toEqual(["name", "email"]);
    expect(checkEnquiry(blank, "job")).toEqual({});
  });

  it("rejects a choice that is not on the list", () => {
    expect(checkEnquiry({ ...project, need: "free-pizza" }).need).toBe("Pick from the list.");
    expect(checkEnquiry({ ...project, tools: ["erp", "abacus"] }).tools).toBe("Pick from the list.");
  });

  it("rejects more answers than there are choices", () => {
    expect(checkEnquiry({ ...project, tools: Array<string>(7).fill("erp") }).tools).toBe("Pick from the list.");
  });

  it("offers each of the six services as a need, by the service's own id", () => {
    for (const service of SERVICES) expect(checkEnquiry({ ...project, need: service.id })).toEqual({});
  });

  it("rejects an address that is not shaped like an email", () => {
    expect(checkEnquiry({ ...project, email: "sam@example" }).email).toBe("That email address doesn’t look right.");
  });

  it("limits how long an answer can be", () => {
    expect(checkEnquiry({ ...project, message: "x".repeat(5001) }).message).toBe("Keep this under 5,000 characters.");
  });
});

describe("enquiryAsText", () => {
  it("writes the choices out in words", () => {
    const text = enquiryAsText(project);
    expect(text).toContain("Need: Take order entry off our team");
    expect(text).toContain("Start: In 1 to 3 months");
    expect(text).toContain("Uses now: An ERP, Email");
    expect(text).toContain("Company: Not given");
    expect(text.endsWith(project.message)).toBe(true);
  });
});
