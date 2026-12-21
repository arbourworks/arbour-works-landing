import { SITE } from "./site";

/**
 * Each page's title and description in search results. Titles go through the
 * layout's template ("About … / Arbour Works"). The home page uses the
 * layout's default title. The legal pages keep theirs in their MDX files.
 */
export const META = {
  home: {
    description:
      "An independent design and software studio in South Yarra, Melbourne. We connect the tools you already use, automate the paperwork and build what’s missing.",
  },
  about: {
    title: "About the studio in South Yarra, Melbourne",
    description:
      "Every engineer at Arbour Works built product at a Y Combinator startup. One studio does the design and the engineering, from the spreadsheet to handover.",
  },
  contact: {
    title: "Contact the studio and start a project",
    description: `Tell us which bit of the job is slowing the team down. Five short steps, then book a call or get a reply by email. The studio is at ${SITE.address.street}, ${SITE.address.locality}.`,
  },
  blog: {
    title: "Notes on software, automation and brand",
    description:
      "Plain write-ups from a Melbourne studio on connecting business tools, automating quotes and order entry, customer portals, rebrands and launching software.",
  },
  notFound: {
    title: "Page not found",
    description: "This page isn’t here. It may have moved, or the address may have a typo.",
  },
} as const;
