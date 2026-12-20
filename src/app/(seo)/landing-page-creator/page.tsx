import { MarketingPage, marketingMetadata } from "@/components/cine/page-kit";
import { landingPageCreator } from "@/content/marketing/creator-tools";

export const metadata = marketingMetadata(landingPageCreator);

export default function Page() {
  return <MarketingPage page={landingPageCreator} />;
}
