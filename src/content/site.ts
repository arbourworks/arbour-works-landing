/** Facts about the studio. Wording follows the brand kit, edition 1.1. */
export const SITE = {
  name: "Arbour Works",
  descriptor: "An independent design and software studio",
  description:
    "Arbour Works is an independent design and software studio in Melbourne. We connect the tools you already use, automate the paperwork between them, and build what’s missing.",
  location: "Melbourne, AU",
  domain: "arbourworks.com.au",
  url: "https://arbourworks.com.au",
} as const;

/** The one invitation on the page. Every button that leads to the form says this. */
export const INVITATION = "Start a project";

/** Anchors the header and buttons jump to. */
export const ANCHOR = { work: "work", contact: "contact" } as const;
