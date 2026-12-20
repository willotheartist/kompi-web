import ProfitMarginCalculator from "@/components/tools/ProfitMarginCalculator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("profit-margin-calculator");

export default function Page() {
  return (
    <ToolPage slug="profit-margin-calculator">
      <ProfitMarginCalculator variant="public" />
    </ToolPage>
  );
}
