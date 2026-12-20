import { CaseConverter } from "@/components/tools/CaseConverter";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("case-converter");

export default function Page() {
  return (
    <ToolPage slug="case-converter">
      <CaseConverter />
    </ToolPage>
  );
}
