import { SERVICES, type ServiceId, serviceHref } from "@/content/services";
import { BLOG, ELSEWHERE, ROUTE, SITE } from "@/content/site";
import type { Post } from "./blog";
import { absolute } from "./metadata";

/**
 * The site as schema.org structured data, built from the same facts as the
 * pages so the two cannot disagree. Things refer to each other by `@id`.
 * Google does not join `@id`s across pages, so STUDIO_GRAPH, with the studio's
 * address, is on every page, and STUDIO repeats the studio's name and url so
 * each page's things stand alone.
 */

const HOME = absolute(ROUTE.home);
const STUDIO_ID = absolute("/#organisation");
const WEBSITE_ID = absolute("/#website");
const serviceId = (id: ServiceId) => absolute(`/#service-${id}`);

/** The square mark on ink, as search engines show the studio's logo. */
const LOGO = { "@type": "ImageObject", url: absolute("/brand/arbour-works-512.png"), width: 512, height: 512 };
const AUSTRALIA = { "@type": "Country", name: "Australia" };

/** The studio, as another thing names it. */
const STUDIO = { "@type": "Organization", "@id": STUDIO_ID, name: SITE.name, url: HOME };

/** The blog, as a post names it. Only the blog's own page says more about it. */
const BLOG_IN_BRIEF = { "@type": "Blog", "@id": absolute(`${ROUTE.blog}#blog`), name: BLOG.name, url: absolute(ROUTE.blog) };

/** The studio, its services and the site, on every page. */
export const STUDIO_GRAPH = {
  "@graph": [
    {
      "@type": "LocalBusiness",
      "@id": STUDIO_ID,
      name: SITE.name,
      legalName: SITE.legalName,
      taxID: SITE.abn.replaceAll(" ", ""),
      description: SITE.description,
      url: HOME,
      logo: LOGO,
      image: LOGO.url,
      address: {
        "@type": "PostalAddress",
        streetAddress: SITE.address.street,
        addressLocality: SITE.address.locality,
        addressRegion: SITE.address.region,
        postalCode: SITE.address.postcode,
        addressCountry: SITE.address.country,
      },
      geo: { "@type": "GeoCoordinates", ...SITE.geo },
      areaServed: AUSTRALIA,
      // The words buyers search for, beside the service names.
      knowsAbout: [
        ...SERVICES.map(({ name }) => name),
        "AI-assisted quoting",
        "Order entry automation",
        "Customer portals",
        "Design systems",
      ],
      sameAs: ELSEWHERE.filter(({ href }) => href).map(({ href }) => href),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Services",
        itemListElement: SERVICES.map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            "@id": serviceId(service.id),
            name: service.name,
            description: `${service.title}. ${service.withUs}`,
            url: absolute(serviceHref(service.id)),
            provider: { "@id": STUDIO_ID },
            areaServed: AUSTRALIA,
          },
        })),
      },
    },
    { "@type": "WebSite", "@id": WEBSITE_ID, url: HOME, name: SITE.name, inLanguage: SITE.language, publisher: { "@id": STUDIO_ID } },
  ],
};

/** A page about the studio, such as About or Contact. */
export const studioPage = (
  type: "AboutPage" | "ContactPage",
  { path, title, description }: { path: string; title: string; description: string },
) => ({
  "@type": type,
  "@id": absolute(`${path}#webpage`),
  url: absolute(path),
  name: title,
  description,
  inLanguage: SITE.language,
  isPartOf: { "@id": WEBSITE_ID },
  about: STUDIO,
});

/** A post, on its own page and in the blog's list. */
export function blogPosting(post: Post) {
  return {
    "@type": "BlogPosting",
    "@id": absolute(`${post.path}#article`),
    url: absolute(post.path),
    mainEntityOfPage: absolute(post.path),
    headline: post.title,
    description: post.description,
    image: absolute(`${post.path}/opengraph-image`),
    datePublished: post.published,
    dateModified: post.modified,
    inLanguage: SITE.language,
    author: STUDIO,
    publisher: { ...STUDIO, logo: LOGO },
    ...(post.service ? { about: { "@type": "Service", "@id": serviceId(post.service.id), name: post.service.name } } : {}),
    isPartOf: BLOG_IN_BRIEF,
  };
}

/** The blog and every post in it, newest first. */
export const blog = (posts: readonly Post[]) => ({
  ...BLOG_IN_BRIEF,
  description: BLOG.description,
  inLanguage: SITE.language,
  isPartOf: { "@id": WEBSITE_ID },
  publisher: STUDIO,
  blogPost: posts.map(blogPosting),
});

/** The trail from the home page down to this page. */
export const breadcrumbs = (trail: readonly { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map(({ name, path }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: absolute(path),
  })),
});
