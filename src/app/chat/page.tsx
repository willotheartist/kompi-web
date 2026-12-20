import { MarketingPage, marketingMetadata } from "@/components/cine/page-kit";
import { chat } from "@/content/marketing/chat";

export const metadata = marketingMetadata(chat);

export default function Page() {
  return <MarketingPage page={chat} />;
}
