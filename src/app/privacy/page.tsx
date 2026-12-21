import { LegalPage } from "@/components/LegalPage";
import Privacy, { page } from "@/content/legal/privacy.mdx";
import { ROUTE } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({ ...page, path: ROUTE.privacy });

export default function PrivacyPolicy() {
  return <LegalPage page={page} Content={Privacy} />;
}
