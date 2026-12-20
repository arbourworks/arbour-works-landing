import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { EnquiryFunnel } from "./EnquiryFunnel";

it("renders on the server, open on its first step", () => {
  expect(renderToString(<EnquiryFunnel />)).toContain("What can we help with?");
});
