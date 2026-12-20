import { QrPage, qrMetadata } from "@/components/cine/qr-page";

export const metadata = qrMetadata("qr-code/for-restaurant");

export default function Page() {
  return <QrPage page="qr-code/for-restaurant" />;
}
