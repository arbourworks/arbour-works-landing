import type { Metadata } from "next";
import { Hero } from "@/components/sections/Hero";
import { Invitation } from "@/components/sections/Invitation";
import { Studio } from "@/components/sections/Studio";
import { Work } from "@/components/sections/Work";

export const metadata: Metadata = { alternates: { canonical: "/" } };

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
