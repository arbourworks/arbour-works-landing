import { LEGAL_PAGES } from "@/content/meta";
import { SERVICES, serviceHref } from "@/content/services";
import { ROUTE, SITE } from "@/content/site";
import { POSTS } from "@/lib/blog";
import { absolute } from "@/lib/metadata";

/** A markdown link with a line about where it goes. */
const item = (name: string, path: string, about: string) => `- [${name}](${absolute(path)}): ${about}`;

/**
 * The site in brief for AI assistants, in the llms.txt format (https://llmstxt.org).
 * A summary with links, built from the same facts as the pages. Built once, at build.
 */
export function GET() {
  const text = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.descriptor} at ${SITE.addressLine}, Melbourne, Australia. One studio does the design and the engineering. Every engineer built product at a Y Combinator startup in Silicon Valley before building it here.`,
    "",
    "We work with established businesses (construction, manufacturing, wholesale supply) and with founders, mostly in Australia. We connect the tools a business already uses, automate the paperwork between them, and build what’s missing. A person keeps the final say. No prices are published. A project starts with an enquiry.",
    "",
    "## Pages",
    "",
    item("What we do", ROUTE.work, "six services, each with an example of how the job runs today"),
    item("About", ROUTE.about, "who does the work and how a job runs"),
    item("Start a project", ROUTE.contact, "the enquiry, then a call or a reply by email"),
    "",
    "## Services",
    "",
    // Each service links to the post that explains it, or to its place on the home page until it has one.
    ...SERVICES.map((service) =>
      item(
        service.name,
        POSTS.find((post) => post.service === service)?.path ?? serviceHref(service.id),
        `${service.title}. ${service.withUs}`,
      ),
    ),
    "",
    "## Blog",
    "",
    ...POSTS.map((post) => item(post.title, post.path, post.description)),
    "",
    "## Optional",
    "",
    ...LEGAL_PAGES.map(({ title, path }) => `- [${title}](${absolute(path)})`),
    "",
  ].join("\n");

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
