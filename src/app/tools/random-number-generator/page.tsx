import { RandomNumberGenerator } from "@/components/tools/RandomNumberGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("random-number-generator");

export default function Page() {
  return (
    <ToolPage slug="random-number-generator">
      <RandomNumberGenerator variant="public" />
    </ToolPage>
  );
}
