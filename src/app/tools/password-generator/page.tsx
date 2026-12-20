import PasswordGenerator from "@/components/tools/PasswordGenerator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("password-generator");

export default function Page() {
  return (
    <ToolPage slug="password-generator">
      <PasswordGenerator variant="public" />
    </ToolPage>
  );
}
