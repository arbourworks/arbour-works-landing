/** Facts about the studio. Wording follows the brand kit, edition 1.1. */
export const SITE = {
  name: "Arbour Works",
  descriptor: "An independent design and software studio",
  description:
    "Arbour Works is an independent design and software studio in Melbourne. We connect the tools you already use, automate the paperwork between them, and build what’s missing.",
  /** What the studio is and who it works with, in the brand guide's words. */
  about:
    "We’re an independent design and software studio in Melbourne. We work with businesses and agencies, from the first sketch to launch.",
  location: "Melbourne, AU",
  /** The office address, a line at a time. */
  addressLines: ["11 Wilson St", "South Yarra VIC 3141"],
  domain: "arbourworks.com.au",
  url: "https://arbourworks.com.au",
  /**
   * The Google Calendar appointment schedule people can book a call from.
   * Google gives an address for embedding: in the schedule choose Share, then
   * Website embed, then Inline, and take the `src` of the iframe it shows.
   * Set it on the host as NEXT_PUBLIC_BOOKING_URL. While it is empty no
   * calendar is offered.
   */
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL ?? "",
  /** How soon the studio promises to answer an enquiry. Shown once an enquiry is sent. */
  replyWithin: "one business day",
} as const;

/** The one invitation on the site. Every button that leads to the enquiry says this. */
export const INVITATION = "Start a project";

export const ROUTE = { home: "/", work: "/#work", about: "/about", contact: "/contact" } as const;

/** The pages, as the header and footer list them. */
export const PAGES = [
  { label: "Work", href: ROUTE.work },
  { label: "About", href: ROUTE.about },
  { label: "Contact", href: ROUTE.contact },
] as const;

/** Where else the studio is. A profile with no address yet is listed without a link. */
export const ELSEWHERE: readonly { label: string; href: string }[] = [
  { label: "LinkedIn", href: "" },
  { label: "Instagram", href: "" },
  { label: "X", href: "" },
  { label: "GitHub", href: "https://github.com/arbourworks" },
];
