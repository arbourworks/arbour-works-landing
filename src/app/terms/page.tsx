import { LegalPage } from "@/components/LegalPage";
import Terms from "@/content/legal/terms.mdx";
import { META } from "@/content/meta";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(META.terms);

export default function TermsOfUse() {
  return <LegalPage page={META.terms} Content={Terms} />;
}
