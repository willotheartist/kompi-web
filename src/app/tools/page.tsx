import { MarketingPage, marketingMetadata } from "@/components/cine/page-kit";
import { CineToolsDirectory } from "@/components/cine/tools-directory";
import { toolsHub } from "@/content/marketing/tools-hub";

export const metadata = marketingMetadata(toolsHub);

export default function Tools() {
  return (
    <MarketingPage page={toolsHub}>
      <CineToolsDirectory />
    </MarketingPage>
  );
}
