import { UtmBuilder } from "@/components/tools/UtmBuilder";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("utm-builder");

export default function Page() {
  return (
    <ToolPage slug="utm-builder">
      <UtmBuilder variant="public" />
    </ToolPage>
  );
}
