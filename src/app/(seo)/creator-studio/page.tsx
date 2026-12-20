import { MarketingPage, marketingMetadata } from "@/components/cine/page-kit";
import { creatorStudio } from "@/content/marketing/creator-studio";

export const metadata = marketingMetadata(creatorStudio);

export default function Page() {
  return <MarketingPage page={creatorStudio} />;
}
