import { TikTokCaptionGenerator } from "@/components/tools/TikTokCaptionGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("tiktok-caption-generator");

export default function Page() {
  return (
    <ToolPage slug="tiktok-caption-generator">
      <TikTokCaptionGenerator variant="public" />
    </ToolPage>
  );
}
