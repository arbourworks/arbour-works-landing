import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Stage } from "@/components/Stage";
import { SITE } from "@/content/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} / Design and software studio`, template: `${SITE.name} / %s` },
  description: SITE.description,
  openGraph: { type: "website", siteName: SITE.name, locale: "en_AU" },
};

export const viewport: Viewport = { themeColor: "#f8f5ef" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className={`${geist.variable} antialiased`}>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        {/* One canvas for every page, so moving between pages never rebuilds the 3D. */}
        <Stage />
      </body>
    </html>
  );
}
