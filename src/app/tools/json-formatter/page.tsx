import JsonFormatter from "@/components/tools/JsonFormatter";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("json-formatter");

export default function Page() {
  return (
    <ToolPage slug="json-formatter">
      <JsonFormatter variant="public" />
    </ToolPage>
  );
}
