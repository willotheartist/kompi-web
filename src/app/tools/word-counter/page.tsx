import { WordCounter } from "@/components/tools/WordCounter";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("word-counter");

export default function Page() {
  return (
    <ToolPage slug="word-counter">
      <WordCounter />
    </ToolPage>
  );
}
