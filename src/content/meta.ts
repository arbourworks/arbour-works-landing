import { ROUTE, SITE } from "./site";

/**
 * Each page's address, and its title and description in search results.
 * Titles go through the layout's template ("About … / Arbour Works"). The home
 * page uses the layout's default title, and the missing page has no address.
 * A legal page also records the day its text last changed, as YYYY-MM-DD.
 */
export const META = {
  home: {
    path: ROUTE.home,
    description:
      "An independent design and software studio in South Yarra, Melbourne. We connect the tools you already use, automate the paperwork and build what’s missing.",
  },
  about: {
    path: ROUTE.about,
    title: "About the studio in South Yarra, Melbourne",
    description:
      "Every engineer at Arbour Works built product at a Y Combinator startup. One studio does the design and the engineering, from the spreadsheet to handover.",
  },
  contact: {
    path: ROUTE.contact,
    title: "Contact the studio and start a project",
    description: `Tell us which bit of the job is slowing the team down. Five short steps, then book a call or get a reply by email. The studio is at ${SITE.address.street}, ${SITE.address.locality}.`,
  },
  blog: {
    path: ROUTE.blog,
    title: "Notes on software, automation and brand",
    description:
      "Plain write-ups from a Melbourne studio on connecting business tools, automating quotes and order entry, customer portals, rebrands and launching software.",
  },
  privacy: {
    path: ROUTE.privacy,
    title: "Privacy policy",
    description:
      "What the Arbour Works website collects when you send an enquiry, what we use it for, who handles it on the way to us, and how to see, correct or delete it.",
    updated: "2026-12-21",
  },
  terms: {
    path: ROUTE.terms,
    title: "Terms of use",
    description:
      "The terms for using arbourworks.com.au: what you can do with the site’s content, how enquiries and bookings work, links to other sites and which law applies.",
    updated: "2026-12-21",
  },
  notFound: {
    title: "Page not found",
    description: "This page isn’t here. It may have moved, or the address may have a typo.",
  },
} as const;

/** The legal pages, as the footer and llms.txt list them. */
export const LEGAL_PAGES = [META.privacy, META.terms];
