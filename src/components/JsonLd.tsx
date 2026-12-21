/**
 * Structured data for search engines: one schema.org thing as a JSON-LD
 * script. Every "<" is escaped, so no text inside can close the script early.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
