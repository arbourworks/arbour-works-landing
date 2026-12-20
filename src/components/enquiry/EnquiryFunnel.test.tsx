import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { EnquiryFunnel } from "./EnquiryFunnel";

it("renders on the server without a render loop, open on its first step", () => {
  expect(renderToString(<EnquiryFunnel />)).toMatch(/data-current=""[^>]*><h2[^>]*>What can we help with\?/);
});
