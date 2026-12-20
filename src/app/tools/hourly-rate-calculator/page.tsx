import { HourlyRateCalculator } from "@/components/tools/HourlyRateCalculator";
import { ToolPage, toolMetadata } from "@/components/cine/tool-page";

export const metadata = toolMetadata("hourly-rate-calculator");

export default function Page() {
  return (
    <ToolPage slug="hourly-rate-calculator">
      <HourlyRateCalculator variant="public" />
    </ToolPage>
  );
}
