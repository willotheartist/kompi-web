import { UsernameGenerator } from "@/components/tools/UsernameGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("username-generator");

export default function Page() {
  return (
    <ToolPage slug="username-generator">
      <UsernameGenerator variant="public" />
    </ToolPage>
  );
}
