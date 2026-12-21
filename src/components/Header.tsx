import Link from "next/link";
import { ROUTE } from "@/content/site";
import { Arrow } from "./Arrow";
import { Logo } from "./Logo";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-ivory">
      <div className="page-container flex h-(--aw-header) items-center justify-between">
        <Link href={ROUTE.home}>
          {/* Narrower below 360 px, where the full logo would touch the navigation. */}
          <Logo tone="ink" className="h-auto w-[120px] min-[360px]:w-[140px] md:w-[168px]" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5 text-label md:gap-8">
          <Link href={ROUTE.work} className="hidden hover:underline md:block">
            Work
          </Link>
          <Link href={ROUTE.about} className="hover:underline">
            About
          </Link>
          <Link href={ROUTE.contact} className="link-arrow flex items-center gap-1 hover:underline">
            Contact <Arrow />
          </Link>
        </nav>
      </div>
    </header>
  );
}
