import Image from "next/image";
import inkLogo from "@/assets/brand/arbour-works-ink.svg";
import reverseLogo from "@/assets/brand/arbour-works-reverse.svg";
import { SITE } from "@/content/site";

const ARTWORK = { ink: inkLogo, reverse: reverseLogo };

/** The supplied logo artwork. Ink on light surfaces, reverse on ink. */
export function Logo({ tone, className }: { tone: keyof typeof ARTWORK; className?: string }) {
  return <Image src={ARTWORK[tone]} alt={SITE.name} loading="eager" className={className} />;
}
