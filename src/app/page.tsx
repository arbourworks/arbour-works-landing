import { Hero } from "@/components/sections/Hero";
import { Invitation } from "@/components/sections/Invitation";
import { Studio } from "@/components/sections/Studio";
import { Work } from "@/components/sections/Work";
import { META } from "@/content/meta";
import { ROUTE } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({ ...META.home, path: ROUTE.home });

export default function Home() {
  return (
    <>
      <Hero />
      <Work />
      <Studio />
      <Invitation />
    </>
  );
}
