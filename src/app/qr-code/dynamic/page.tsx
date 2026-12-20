import { QrPage, qrMetadata } from "@/components/cine/qr-page";

export const metadata = qrMetadata("qr-code/dynamic");

export default function Page() {
  return <QrPage page="qr-code/dynamic" />;
}
