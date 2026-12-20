import { ANCHOR } from "@/content/site";
import { Arrow } from "./Arrow";
import { Logo } from "./Logo";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-ivory">
      <div className="mx-auto flex h-(--aw-header) max-w-(--container-page) items-center justify-between px-(--aw-margin)">
        <a href="#top">
          <Logo tone="ink" className="h-auto w-[140px] md:w-[168px]" />
        </a>
        <nav aria-label="Main" className="flex items-center gap-8 text-label">
          <a href={`#${ANCHOR.work}`} className="hidden hover:underline md:block">
            Work
          </a>
          <a href={`#${ANCHOR.contact}`} className="link-arrow flex items-center gap-1 hover:underline">
            Contact <Arrow />
          </a>
        </nav>
      </div>
    </header>
  );
}
