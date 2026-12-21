/**
 * What the MDX files under src/content export beside their text. @types/mdx
 * types only the default export, so each folder's named export is declared
 * here. The MDX files themselves are not type-checked.
 */
declare module "@/content/legal/*.mdx" {
  import type { MDXContent } from "mdx/types";
  import type { LegalPageFacts } from "@/components/LegalPage";

  export const page: LegalPageFacts;
  const Content: MDXContent;
  export default Content;
}
