import { SITE } from "@/content/site";

/** The studio's address, a line at a time. */
export function Address({ className }: { className?: string }) {
  return (
    <address className={`not-italic ${className ?? ""}`}>
      {SITE.addressLines.map((line) => (
        <span key={line} className="block">
          {line}
        </span>
      ))}
    </address>
  );
}
