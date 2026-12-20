import { InstagramCaptionGenerator } from "@/components/tools/InstagramCaptionGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("instagram-caption-generator");

export default function Page() {
  return (
    <ToolPage slug="instagram-caption-generator">
      <InstagramCaptionGenerator variant="public" />
    </ToolPage>
  );
}
