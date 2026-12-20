import { MarketingPage, marketingMetadata } from "@/components/cine/page-kit";
import { urlShortener } from "@/content/marketing/url-shortener";

export const metadata = marketingMetadata(urlShortener);

export default function Page() {
  return <MarketingPage page={urlShortener} />;
}
