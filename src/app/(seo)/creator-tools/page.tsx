import { MarketingPage, marketingMetadata } from "@/components/cine/page-kit";
import { CineToolsDirectory } from "@/components/cine/tools-directory";
import { creatorTools } from "@/content/marketing/creator-tools";

export const metadata = marketingMetadata(creatorTools);

export default function Page() {
  return (
    <MarketingPage page={creatorTools}>
      <CineToolsDirectory only={["Creator"]} />
    </MarketingPage>
  );
}
