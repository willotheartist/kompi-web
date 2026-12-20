import { YoutubeTitleGenerator } from "@/components/tools/YoutubeTitleGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("youtube-title-generator");

export default function Page() {
  return (
    <ToolPage slug="youtube-title-generator">
      <YoutubeTitleGenerator variant="public" />
    </ToolPage>
  );
}
