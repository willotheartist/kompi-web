import { MarketingPage, marketingMetadata } from "@/components/cine/page-kit";
import { kompiSuite } from "@/content/marketing/kompi-suite";

// Legacy landing URL kept live; its canonical points to /kompi-suite.
export const metadata = marketingMetadata(kompiSuite);

export default function Page() {
  return <MarketingPage page={kompiSuite} />;
}
