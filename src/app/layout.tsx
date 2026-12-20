import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { Stage } from "@/components/Stage";
import { SITE } from "@/content/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

const title = `${SITE.name}. ${SITE.descriptor}.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title,
  description: SITE.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE.name, title, description: SITE.description, url: "/", locale: "en_AU" },
};

export const viewport: Viewport = { themeColor: "#f8f5ef" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className={`${geist.variable} antialiased`}>
      <body>
        {children}
        <Stage />
      </body>
    </html>
  );
}
