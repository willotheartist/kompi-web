import Script from "next/script";

/** Owner's Meta Pixel and Google Analytics 4 on their public Card. IDs are checked again here. */
export function CardPixels({ tracking }: { tracking?: { metaPixel?: string; ga4?: string } }) {
  const meta = tracking?.metaPixel && /^\d{6,20}$/.test(tracking.metaPixel) ? tracking.metaPixel : null;
  const ga = tracking?.ga4 && /^G-[A-Z0-9]{4,15}$/.test(tracking.ga4) ? tracking.ga4 : null;
  return (
    <>
      {meta && (
        <Script id="card-meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${meta}');fbq('track','PageView');`}
        </Script>
      )}
      {ga && (
        <>
          <Script id="card-ga4-src" src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="card-ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
        </>
      )}
    </>
  );
}
