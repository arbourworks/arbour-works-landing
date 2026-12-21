import { LegalPage } from "@/components/LegalPage";
import Privacy from "@/content/legal/privacy.mdx";
import { META } from "@/content/meta";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(META.privacy);

export default function PrivacyPolicy() {
  return <LegalPage page={META.privacy} Content={Privacy} />;
}
