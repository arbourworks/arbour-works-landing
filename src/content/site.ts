/** The office, in the parts search engines and maps ask for. */
const ADDRESS = { street: "11 Wilson St", locality: "South Yarra", region: "VIC", postcode: "3141", country: "AU" } as const;
const ADDRESS_LINES = [ADDRESS.street, `${ADDRESS.locality} ${ADDRESS.region} ${ADDRESS.postcode}`] as const;

/** Facts about the studio. Wording follows the brand kit, edition 1.1. */
export const SITE = {
  name: "Arbour Works",
  legalName: "Arbour Group Pty Ltd",
  abn: "81 701 728 234",
  /** The language the site is written in, as a BCP 47 tag. */
  language: "en-AU",
  descriptor: "An independent design and software studio",
  description:
    "Arbour Works is an independent design and software studio in Melbourne. We connect the tools you already use, automate the paperwork between them, and build what’s missing.",
  /** What the studio is and who it works with, in the brand guide's words. */
  about:
    "We’re an independent design and software studio in Melbourne. We work with businesses and agencies, from the first sketch to launch.",
  engineers:
    "Need to launch quickly? We have engineers who’ve built products at Y Combinator startups. Our team also includes cyber security specialists who’ve held government security clearances and all-rounders who’ve worked at AWS, Google or Microsoft.",
  location: "Melbourne, AU",
  address: ADDRESS,
  /** The office address as it is written, a line at a time. */
  addressLines: ADDRESS_LINES,
  /** The same address on one line. */
  addressLine: ADDRESS_LINES.join(", "),
  /** The building at 11 Wilson St (The Commons), from OpenStreetMap. Five decimal places, as Google asks. */
  geo: { latitude: -37.84366, longitude: 144.99609 },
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

export const ROUTE = {
  home: "/",
  work: "/#work",
  about: "/about",
  contact: "/contact",
  blog: "/blog",
  feed: "/blog/feed.xml",
  privacy: "/privacy",
  terms: "/terms",
} as const;

/** The blog's name and introduction, and who its byline names. */
export const BLOG = {
  title: "Blog",
  /** Its name away from the site, in feed readers and search results. */
  name: `${SITE.name} Blog`,
  description: "Plain explanations of the work we do, with examples from the industries we work in.",
  author: "Arbour Works Team",
} as const;

/** The pages, as the footer lists them. The blog is reached from the footer only, never the header. */
export const PAGES = [
  { label: "Work", href: ROUTE.work },
  { label: "About", href: ROUTE.about },
  { label: "Contact", href: ROUTE.contact },
  { label: "Blog", href: ROUTE.blog },
] as const;

/** Where else the studio is. A profile with no address yet is listed without a link. */
export const ELSEWHERE: readonly { label: string; href: string }[] = [
  { label: "LinkedIn", href: "" },
  { label: "Instagram", href: "" },
  { label: "X", href: "" },
  { label: "GitHub", href: "https://github.com/arbourworks" },
];
