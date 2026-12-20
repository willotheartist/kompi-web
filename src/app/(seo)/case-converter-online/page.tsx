import { CaseConverter } from "@/components/tools/CaseConverter";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

// Duplicate URL kept live; its canonical points to /tools/case-converter.
export const metadata = toolMetadata("case-converter");

export default function Page() {
  return (
    <ToolPage slug="case-converter">
      <CaseConverter />
    </ToolPage>
  );
}
