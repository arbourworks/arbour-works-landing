import type { Metadata } from "next";
import Link from "next/link";
import { Invitation } from "@/components/sections/Invitation";
import { META } from "@/content/meta";
import { ROUTE } from "@/content/site";

// No canonical address: Next.js answers 404 and tells search engines not to index the page.
export const metadata: Metadata = META.notFound;

/** Any address the site doesn't have: what happened, and the pages that are there. */
export default function NotFound() {
  return (
    <>
      <section className="page-grid pt-12 md:pt-16">
        <h1 className="col-span-full text-display md:col-span-8">
          This page isn’t here
          <span aria-hidden className="text-lemon">
            .
          </span>
        </h1>
        <div className="col-span-full mt-8 md:col-span-6">
          <p className="text-intro">It may have moved, or the address may have a typo. These pages are where they should be.</p>
          <ul className="mt-8 grid gap-2">
            <li>
              <Link href={ROUTE.home} className="underline">
                The home page
              </Link>
            </li>
            <li>
              <Link href={ROUTE.work} className="underline">
                What we do
              </Link>
            </li>
            <li>
              <Link href={ROUTE.about} className="underline">
                About the studio
              </Link>
            </li>
          </ul>
        </div>
      </section>
      <Invitation />
    </>
  );
}
