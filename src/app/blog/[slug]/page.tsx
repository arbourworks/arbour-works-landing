import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/Arrow";
import { JsonLd } from "@/components/JsonLd";
import { Plate } from "@/components/Plate";
import { Invitation } from "@/components/sections/Invitation";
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
      modifiedTime: post.updated ?? post.published,
      authors: [BLOG.author],
      section: serviceOf(post)?.name,
    },
  };
}

/** A post: the way back, its title, introduction and byline, its service's plate, its text, then ways on. */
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
        <div className="col-span-full md:col-span-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex gap-x-(--aw-gap) text-label">
              {trail.map(({ name, path }) => (
                <li key={path}>
                  {/* Padded out to a 44 px target, with the padding taken back so the spacing stays the same. */}
                  <Link href={path} className="-my-3 inline-block py-3 underline">
                    {name}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-6 text-section">{post.title}</h1>
          <p className="mt-6 text-intro">{post.description}</p>
          <Byline post={post} className="mt-6" />
          {post.service && <Plate scene={post.service} className="mt-12" />}
          <div className="mt-12 md:mt-16">
            <post.Content />
          </div>
          {service && (
            <Link
              href={`/#${service.id}`}
              className="link-arrow mt-16 inline-flex items-center gap-1 text-label underline md:mt-20"
            >
              {service.name} at {SITE.name} <Arrow />
            </Link>
          )}
          <h2 className="mt-16 text-label text-muted md:mt-20">Other notes</h2>
          <ul className="mt-4 grid gap-2">
            {otherPosts(post).map((other) => (
              <li key={other.slug}>
                <Link href={other.path} className="underline">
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
