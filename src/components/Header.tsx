import Link from "next/link";
import { PAGES, ROUTE } from "@/content/site";
import { Arrow } from "./Arrow";
import { Logo } from "./Logo";

const [work, about, contact] = PAGES;

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-ivory">
      <div className="page-container flex h-(--aw-header) items-center justify-between">
        <Link href={ROUTE.home}>
          <Logo tone="ink" className="h-auto w-[140px] md:w-[168px]" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-5 text-label md:gap-8">
          <Link href={work.href} className="hidden hover:underline md:block">
            {work.label}
          </Link>
          <Link href={about.href} className="hover:underline">
            {about.label}
          </Link>
          <Link href={contact.href} className="link-arrow flex items-center gap-1 hover:underline">
            {contact.label} <Arrow />
          </Link>
        </nav>
      </div>
    </header>
  );
}
