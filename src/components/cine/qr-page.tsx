import { FreeQrGenerator } from "@/components/qr-code-generator/FreeQrGenerator";
import { QR_PAGES } from "@/content/marketing/qr";
import { MarketingPage, marketingMetadata } from "./page-kit";

export function qrMetadata(key: string) {
  return marketingMetadata(QR_PAGES[key]);
}

/** A cinematic QR page with the live QR studio on a stage after the hero. */
export function QrPage({ page: key }: { page: string }) {
  return (
    <MarketingPage page={QR_PAGES[key]}>
      <section className="cx-tool-stage" id="tool" aria-label="QR code generator">
        <div className="cx-shell"><div className="cx-tool-card"><FreeQrGenerator /></div></div>
      </section>
    </MarketingPage>
  );
}
