import Link from "next/link";
import { LEGAL_PAGES } from "@/content/meta";
import { ELSEWHERE, PAGES, SITE } from "@/content/site";
import { Logo } from "./Logo";

/** The two lists, and the legal links under them, share the last four columns, two each. */
const RIGHT = "col-span-full grid grid-cols-subgrid md:col-span-4 md:col-start-9";

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="col-span-2">
      <h2 className="text-label text-ivory/60">{title}</h2>
      <div className="mt-4 grid gap-2">{children}</div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="on-ink">
      <div className="page-grid gap-y-12 py-16 md:py-20">
        <div className="col-span-full md:col-span-5">
          <Logo tone="reverse" className="h-auto w-[140px] md:w-[168px]" />
          <p className="mt-6 max-w-[28ch] text-ivory/80">{SITE.descriptor}.</p>
          <p className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-label text-ivory/60">
            <span>{SITE.legalName}</span>
            <span className="whitespace-nowrap">ABN {SITE.abn}</span>
          </p>
        </div>

        <div className={RIGHT}>
          <Column title="Pages">
            {PAGES.map((page) => (
              <Link key={page.href} href={page.href} className="hover:underline">
                {page.label}
              </Link>
            ))}
          </Column>

          <Column title="Elsewhere">
            {ELSEWHERE.map(({ label, href }) =>
              href ? (
                <a key={label} href={href} className="hover:underline">
                  {label}
                </a>
              ) : (
                <span key={label} className="text-ivory/60">
                  {label}
                </span>
              ),
            )}
          </Column>
        </div>

        <div className="col-span-full grid grid-cols-subgrid gap-y-3 border-t border-ivory/20 pt-6 text-label">
          <p className="col-span-full flex gap-(--aw-gap) text-ivory/60 md:col-span-5">
            <span>© {SITE.name}</span>
            <span>{SITE.domain}</span>
          </p>
          <nav aria-label="Legal" className={RIGHT}>
            {LEGAL_PAGES.map((page) => (
              <Link key={page.path} href={page.path} className="hit-area col-span-2 hover:underline">
                {page.title}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
