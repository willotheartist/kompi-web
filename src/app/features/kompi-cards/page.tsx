import { MarketingPage, marketingMetadata } from "@/components/cine/page-kit";
import { kompiCards } from "@/content/marketing/kompi-cards";

export const metadata = marketingMetadata(kompiCards);

export default function Page() {
  return <MarketingPage page={kompiCards} />;
}
