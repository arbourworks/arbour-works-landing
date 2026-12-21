import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Plate } from "@/components/Plate";
import { Invitation } from "@/components/sections/Invitation";
import { META } from "@/content/meta";
import { BLOG, ROUTE } from "@/content/site";
import { POSTS } from "@/lib/blog";
import { pageMetadata } from "@/lib/metadata";
import { blog } from "@/lib/schema";
import { Byline } from "./Byline";

export const metadata = pageMetadata({ ...META.blog, path: ROUTE.blog });

export default function Blog() {
  return (
    <>
      <JsonLd data={blog(POSTS)} />
      <section className="page-grid pt-12 md:pt-16">
        <h1 className="col-span-full text-section">{BLOG.title}</h1>
        <p className="col-span-full mt-6 max-w-[40ch] text-intro">{BLOG.description}</p>

        <ul className="col-span-full mt-12 grid grid-cols-subgrid md:mt-16">
          {POSTS.map((post) => (
            // The title's link covers the whole row, so the row is one target.
            <li
              key={post.slug}
              className="group relative col-span-full grid grid-cols-subgrid gap-y-6 border-t border-line py-8 last:border-b md:py-10"
            >
              {post.service && <Plate scene={post.service} className="col-span-full md:col-span-4" />}
              <div className="col-span-full md:col-span-7 md:col-start-6">
                <h2 className="text-title">
                  <Link
                    href={post.path}
                    className="group-hover:underline after:absolute after:inset-0 focus-visible:outline-0 focus-visible:after:outline-2 focus-visible:after:outline-offset-3 focus-visible:after:outline-current"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-4 max-w-[60ch] text-muted">{post.description}</p>
                <Byline post={post} className="mt-6" />
              </div>
            </li>
          ))}
        </ul>
      </section>
      <Invitation />
    </>
  );
}
