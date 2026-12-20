import { MarketingPage, marketingMetadata } from "@/components/cine/page-kit";
import { support } from "@/content/marketing/support";

export const metadata = marketingMetadata(support);

export default function Support() {
  return <MarketingPage page={support} />;
}
