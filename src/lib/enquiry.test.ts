import { describe, expect, it } from "vitest";
import { SERVICES } from "@/content/services";
import {
  checkEnquiry,
  type Enquiry,
  enquiryAsText,
  fieldsOn,
  firstStepWithProblem,
  readEnquiry,
  stepsFor,
} from "./enquiry";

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

  it("keeps every tool that was ticked, and counts one ticked twice once", () => {
    expect(readEnquiry(form({ tools: ["erp", "email", "erp"] })).tools).toEqual(["erp", "email"]);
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
    expect(stepsFor("orders")).toEqual(["need", "timing", "role", "job", "contact"]);
    expect(stepsFor("question")).toEqual(["need", "job", "contact"]);
    expect(checkEnquiry({ ...project, need: "question", timing: "", role: "" })).toEqual({});
    expect(checkEnquiry({ ...project, need: "question", message: "" })).toEqual({ message: "Add your question." });
  });

  it("lets an answer the visitor was never asked for stay empty, but checks one that arrives", () => {
    const question: Enquiry = { ...project, need: "question", timing: "", role: "", tools: [] };
    expect(checkEnquiry(question)).toEqual({});
    expect(checkEnquiry({ ...question, tools: ["abacus"] })).toEqual({ tools: "Pick from the list." });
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

  it("offers each of the six services as a need, by the service's own id", () => {
    for (const service of SERVICES) expect(checkEnquiry({ ...project, need: service.id })).toEqual({});
  });

  it("rejects an address that is not shaped like an email", () => {
    const refused = [
      "sam@example",
      "sam@example.com.",
      "sam@example.com,",
      "sam@example..com",
      "sam@example.com>",
      "sam,okafor@example.com",
      "<sam@example.com",
      "(sam@example.com)",
      'sam@example.com"',
      "mailto:sam@example.com",
    ];
    for (const email of ["sam+tag@example.com", "o'brien@example.com", "sam@münchen.de"]) {
      expect(checkEnquiry({ ...project, email }), email).toEqual({});
    }
    for (const email of refused) {
      expect(checkEnquiry({ ...project, email }).email, email).toBe("That email address doesn’t look right.");
    }
    expect(checkEnquiry({ ...project, email: "sam.o@mail.example.com.au" })).toEqual({});
  });

  it("limits how long an answer can be", () => {
    expect(checkEnquiry({ ...project, message: "x".repeat(5001) }).message).toBe("Keep this under 5,000 characters.");
  });
});

describe("fieldsOn", () => {
  it("lists what a step asks this visitor, in the order the form asks", () => {
    expect(fieldsOn("job", "orders")).toEqual(["message", "tools"]);
    expect(fieldsOn("job", "question")).toEqual(["message"]);
    expect(fieldsOn("timing", "question")).toEqual([]);
    expect(fieldsOn("contact", "question")).toEqual(["name", "email", "company", "phone"]);
  });
});

describe("firstStepWithProblem", () => {
  it("finds the earliest step that has a problem, among the steps this visitor is asked", () => {
    const problems = { email: "Add an email address we can reply to.", role: "Pick the closest one." };
    expect(firstStepWithProblem(problems, "orders")).toBe(2);
    expect(firstStepWithProblem({ email: problems.email }, "orders")).toBe(4);
    expect(firstStepWithProblem({ email: problems.email }, "question")).toBe(2);
  });

  it("is the first step when nothing is wrong", () => {
    expect(firstStepWithProblem({}, "orders")).toBe(0);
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

  it("leaves out what a plain question was never asked", () => {
    const text = enquiryAsText({ ...project, need: "question", timing: "", role: "", tools: [] });
    expect(text).toContain("Need: I just have a question");
    expect(text).not.toMatch(/Start:|Decision:|Uses now:/);
  });
});
