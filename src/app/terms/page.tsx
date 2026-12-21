import { LegalPage } from "@/components/LegalPage";
import Terms, { page } from "@/content/legal/terms.mdx";
import { ROUTE } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({ ...page, path: ROUTE.terms });

export default function TermsOfUse() {
  return <LegalPage page={page} Content={Terms} />;
}
