import { ROUTE } from "./site";

export const SERVICE_IDS = ["integration", "quoting", "portal", "orders", "brand", "saas"] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];

/** The link to a service's block on the home page. */
export const serviceHref = (id: ServiceId) => `${ROUTE.home}#${id}`;

export type Service = {
  id: ServiceId;
  /** The job, in the buyer's words. */
  title: string;
  /** The same job as the buyer would ask for it, for the enquiry's first question. */
  need: string;
  /** What the studio calls the service. */
  name: string;
  /** An example of how the job runs now. Illustrative, not a client. */
  today: string;
  /** What the studio builds. */
  withUs: string;
  /** What happens once it is built, in order. The 3D model plays these. */
  steps: readonly string[];
};

export const SERVICES: readonly Service[] = [
  {
    id: "integration",
    title: "Connect the tools you already use",
    need: "Connect the tools we already use",
    name: "Software integration",
    today:
      "A construction company runs Xero for accounts, HubSpot for sales, Procore for site work, Outlook for email and Excel for pricing. Staff type the same job into each one.",
    withUs: "We build the layer that joins them. The tools stay. The retyping goes.",
    steps: [
      "A job is entered once.",
      "It reaches accounts, sales, site, email and pricing.",
      "Each tool confirms it has the job.",
    ],
  },
  {
    id: "quoting",
    title: "Quote from your own rules",
    need: "Automate quoting or approvals",
    name: "AI and business process automation",
    today:
      "A manufacturer gets hundreds of quote requests. Each has its own spec, its own attachments and a customer with their own pricing agreement.",
    withUs:
      "We build a quoting system around the pricing and approval rules the business already has. AI drafts the quote. A person approves it.",
    steps: [
      "A request arrives with its spec and attachments.",
      "AI drafts the quote from that customer’s pricing.",
      "It waits at the approval step.",
      "Approved quotes go out in one format.",
    ],
  },
  {
    id: "portal",
    title: "Give customers their own portal",
    need: "A portal for our customers",
    name: "Custom business software",
    today:
      "A commercial furniture supplier wants customers to configure products, see their negotiated price, raise a quote and track an order. Off-the-shelf software doesn’t fit how it sells.",
    withUs: "We build a portal in the supplier’s own brand and connect it to the systems behind it.",
    steps: [
      "Customers configure the product.",
      "They see their negotiated price.",
      "They raise a quote and track the order.",
      "It all lands in the supplier’s systems.",
    ],
  },
  {
    id: "orders",
    title: "Take order entry off your team",
    need: "Take order entry off our team",
    name: "Manual labour automation",
    today:
      "Three people open purchase orders from email, read product codes and quantities off PDFs, check stock, then key each order into the ERP.",
    withUs: "We build the system that does the reading and the keying, and knows when to ask.",
    steps: [
      "AI reads the email and the PDF.",
      "Each line is matched to the catalogue.",
      "Price and stock are checked.",
      "A draft order lands in the ERP.",
      "Anything that doesn’t add up goes to a person.",
    ],
  },
  {
    id: "brand",
    title: "Bring a dated brand up to date",
    need: "Bring our brand up to date",
    name: "Brand identity and digital transformation",
    today:
      "An established business has a logo from one decade, a website from another and paperwork that matches neither.",
    withUs: "We design the identity, then build the buttons, forms and templates the team uses every day.",
    steps: [
      "We gather everything with the name on it.",
      "We design one identity.",
      "Every piece gets the same detail in the same place.",
    ],
  },
  {
    id: "saas",
    title: "Build and launch your product",
    need: "Build and launch a software product",
    name: "End-to-end SaaS development",
    today:
      "A non-technical founder, a funded startup or an established business has a software product in mind and a sketch on paper.",
    withUs: "One team designs it, builds it and gets it live, from the first sketch to launch.",
    steps: [
      "It starts as a sketch.",
      "We build the data and the logic under it.",
      "The sketch becomes the interface.",
      "It ships.",
    ],
  },
];
