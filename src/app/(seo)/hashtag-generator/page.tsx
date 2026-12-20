import { HashtagGenerator } from "@/components/tools/HashtagGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

// Duplicate URL kept live; its canonical points to /tools/hashtag-generator.
export const metadata = toolMetadata("hashtag-generator");

export default function Page() {
  return (
    <ToolPage slug="hashtag-generator">
      <HashtagGenerator variant="public" />
    </ToolPage>
  );
}
