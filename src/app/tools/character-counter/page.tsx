import { CharacterCounter } from "@/components/tools/CharacterCounter";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("character-counter");

export default function Page() {
  return (
    <ToolPage slug="character-counter">
      <CharacterCounter variant="public" />
    </ToolPage>
  );
}
