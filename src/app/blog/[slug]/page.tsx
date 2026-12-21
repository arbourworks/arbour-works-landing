import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/Arrow";
import { JsonLd } from "@/components/JsonLd";
import { Plate } from "@/components/Plate";
import { PlateTrack } from "@/components/PlateTrack";
import { Invitation } from "@/components/sections/Invitation";
import { serviceHref } from "@/content/services";
import { BLOG, ROUTE, SITE } from "@/content/site";
import { findPost, otherPosts, postParams } from "@/lib/blog";
import { pageMetadata, postTitle } from "@/lib/metadata";
import { serviceOf } from "@/lib/post";
import { blogPosting, breadcrumbs } from "@/lib/schema";
import { Byline } from "../Byline";

// Every post is prerendered whole, so a navigation waits for that page rather than showing an empty shell first.
export const instant = false;

export const generateStaticParams = postParams;

async function postFor({ params }: PageProps<"/blog/[slug]">) {
  return findPost((await params).slug) ?? notFound();
}

export async function generateMetadata(props: PageProps<"/blog/[slug]">, parent: ResolvingMetadata): Promise<Metadata> {
  const post = await postFor(props);
  // An article's Open Graph replaces the site's, so it carries over the site's name and locale. Its share card is
  // the opengraph-image beside this page.
  const { siteName, locale } = (await parent).openGraph ?? {};
  return {
    ...pageMetadata({ title: postTitle(post.title), description: post.description, path: post.path }),
    openGraph: {
      siteName,
      locale,
      type: "article",
      title: post.title,
      description: post.description,
      url: post.path,
      publishedTime: post.published,
      modifiedTime: post.modified,
      authors: [BLOG.author],
      section: serviceOf(post)?.name,
    },
  };
}

/**
 * A post: the way back, its title, introduction and byline, its service's plate, its text, then ways on. On a wide
 * screen the plate is pinned beside the title and the text, and its model plays as the reader moves through them.
 */
export default async function BlogPost(props: PageProps<"/blog/[slug]">) {
  const post = await postFor(props);
  const service = serviceOf(post);
  // The visible trail stops at the blog: the title follows it.
  const trail = [
    { name: "Home", path: ROUTE.home },
    { name: BLOG.title, path: ROUTE.blog },
  ];

  return (
    <>
      <JsonLd data={blogPosting(post)} />
      <JsonLd data={breadcrumbs([...trail, { name: post.title, path: post.path }])} />
      <article className="page-grid pt-12 md:pt-16">
        <div className="reading-column lg:col-span-7">
          <nav aria-label="Breadcrumb">
            <ol className="flex text-label">
              {trail.map(({ name, path }, index) => (
                <li key={path}>
                  {index > 0 && (
                    <span aria-hidden className="mx-2 text-muted">
                      /
                    </span>
                  )}
                  <Link href={path} className="hit-area inline-block underline">
                    {name}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-6 text-section">{post.title}</h1>
          <p className="mt-6 text-intro">{post.description}</p>
          <Byline post={post} author={BLOG.author} className="mt-6" />
        </div>
        {post.service && (
          // From 1024 px the track runs beside the title and the text, and the plate sticks under the header for the
          // length of it, never taller than the space there. Below that the plate sits in the flow and fills its track.
          <PlateTrack className="reading-column mt-12 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:mt-0">
            <Plate
              scene={post.service}
              className="lg:sticky lg:top-[calc(var(--aw-header)+24px)] lg:max-h-[calc(100svh-var(--aw-header)-48px)]"
            />
          </PlateTrack>
        )}
        <div className="reading-column mt-12 md:mt-16 lg:col-span-7">
          <post.Content />
        </div>
        <div className="reading-column mt-16 border-t border-line pt-6 md:mt-20 lg:col-span-7">
          {service && (
            <Link href={serviceHref(service.id)} className="link-arrow inline-flex items-center gap-1 text-label underline">
              {service.name} at {SITE.name} <Arrow />
            </Link>
          )}
          <h2 className="mt-16 text-label text-muted first:mt-0">Other notes</h2>
          <ul className="mt-4">
            {otherPosts(post).map((other) => (
              <li key={other.slug} className="border-t border-line last:border-b">
                <Link href={other.path} className="block py-3 underline">
                  {other.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </article>
      <Invitation />
    </>
  );
}
