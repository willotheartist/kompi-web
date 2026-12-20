import { QrPage, qrMetadata } from "@/components/cine/qr-page";

export const metadata = qrMetadata("qr-code/with-logo");

export default function Page() {
  return <QrPage page="qr-code/with-logo" />;
}
