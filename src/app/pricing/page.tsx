import { MarketingPage, marketingMetadata } from "@/components/cine/page-kit";
import { pricing } from "@/content/marketing/pricing";

export const metadata = marketingMetadata(pricing);

export default function Page() {
  return <MarketingPage page={pricing} />;
}
