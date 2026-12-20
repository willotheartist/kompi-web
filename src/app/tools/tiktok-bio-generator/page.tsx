import { TikTokBioGenerator } from "@/components/tools/TikTokBioGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("tiktok-bio-generator");

export default function Page() {
  return (
    <ToolPage slug="tiktok-bio-generator">
      <TikTokBioGenerator variant="public" />
    </ToolPage>
  );
}
