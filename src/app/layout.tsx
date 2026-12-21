import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { Stage } from "@/components/Stage";
import { COLOUR } from "@/content/colours";
import { META } from "@/content/meta";
import { SITE } from "@/content/site";
import { TITLE_TEMPLATE } from "@/lib/metadata";
import { STUDIO_GRAPH } from "@/lib/schema";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

// Every page is built ahead of time, titles and structured data included, so every crawler reads them in the
// first response. The build fails if a change would make any page render per request.
export const ensureStatic = "navigation";

/** Search Console and Bing Webmaster Tools tokens, read at build. A tag is left out while its variable is unset. */
const { GOOGLE_SITE_VERIFICATION, BING_SITE_VERIFICATION } = process.env;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  // The page first, so the words that differ between pages survive when a search result cuts the title short.
  title: { default: `${SITE.name} / Design and software studio in Melbourne`, template: TITLE_TEMPLATE },
  description: META.home.description,
  openGraph: { type: "website", siteName: SITE.name, locale: SITE.language.replace("-", "_") },
  robots: { "max-image-preview": "large" },
  verification: {
    google: GOOGLE_SITE_VERIFICATION,
    ...(BING_SITE_VERIFICATION ? { other: { "msvalidate.01": BING_SITE_VERIFICATION } } : {}),
  },
};

export const viewport: Viewport = { themeColor: COLOUR.ivory };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={SITE.language} className={`${geist.variable} antialiased`}>
      <body>
        <JsonLd data={STUDIO_GRAPH} />
        <Header />
        <main>{children}</main>
        <Footer />
        {/* One canvas for every page, so moving between pages never rebuilds the 3D. */}
        <Stage />
      </body>
    </html>
  );
}
