import Link from "next/link";
import { ELSEWHERE, PAGES, SITE } from "@/content/site";
import { Logo } from "./Logo";

function Column({ title, wide = false, children }: { title: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={wide ? "col-span-2 md:col-span-3" : "col-span-2"}>
      <h2 className="text-label text-ivory/60">{title}</h2>
      <div className="mt-4 grid gap-2">{children}</div>
    </div>
  );
}

export function Footer() {
  const { street, suburb, state, postcode } = SITE.address;

  return (
    <footer className="on-ink">
      <div className="page-grid gap-y-12 py-16 md:py-20">
        <div className="col-span-full md:col-span-5">
          <Logo tone="reverse" className="h-auto w-[140px] md:w-[168px]" />
          <p className="mt-6 max-w-[28ch] text-ivory/80">{SITE.descriptor}.</p>
        </div>

        <Column title="Studio" wide>
          <address className="not-italic">
            {street}
            <br />
            {suburb} {state} {postcode}
          </address>
        </Column>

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

        <p className="col-span-full flex justify-between border-t border-ivory/20 pt-6 text-label text-ivory/60">
          <span>© {SITE.name}</span>
          <span>{SITE.domain}</span>
        </p>
      </div>
    </footer>
  );
}
