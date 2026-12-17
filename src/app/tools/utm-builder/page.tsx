import type { Metadata } from "next";
import { UtmBuilder } from "@/components/tools/UtmBuilder";
import { FooterCTA } from "@/components/footer-cta";
import { Trail, Related } from "@/components/marketing/guide-layout";

const url = "https://kompi.app/tools/utm-builder";
const description = "Create a campaign URL with UTM source, medium, campaign, term and content. Choose a social or email preset, preview the link and copy it free without signing in.";
export const metadata: Metadata = {
  alternates: { canonical: url },
  title: "Free UTM Builder & Campaign URL Creator",
  description,
};
const schema = {
  "@context": "https://schema.org", "@type": "WebApplication",
  name: "Kompi UTM Builder", url, description,
  applicationCategory: "UtilitiesApplication", operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
};

export default function PublicUtmBuilderPage(){
  return <><main className="kg"><div className="kg-wrap">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema)}}/>
    <Trail items={[["Free tools","/tools"],["UTM builder","/tools/utm-builder"]]}/>
    <h1 style={{fontSize:"clamp(44px,5vw,72px)",margin:"20px 0 16px"}}>Free UTM builder</h1>
    <p className="kg-lede">Add campaign tags to a URL so you can tell which email, ad or social post brought people to your site. Build and copy your link here without signing in.</p>
    <section id="utm-builder-tool" aria-label="Campaign URL creator" style={{marginTop:26}}><UtmBuilder variant="public"/></section>
    <section><h2>One launch, three ways in</h2>
      <p style={{marginTop:16}}>A pottery studio is taking bookings for spring classes. Keep <code>utm_campaign=spring_classes</code> the same across all three links. Change the source and medium for each placement.</p>
      <div className="kg-topics">{[
        ["Newsletter","newsletter","email","hero","Use a second content label, footer, to compare two buttons in the same email."],
        ["Instagram","instagram","social","bio","Put this link on the profile. Give a story sticker its own content label."],
        ["Printed flyer","studio_flyer","qr","window","Encode the full tagged URL. Scan a printed proof and check that every tag survives the redirect."],
      ].map(([name,source,medium,content,note])=><div className="kg-step" key={source}>
        <h3>{name}</h3><code style={{display:"block",overflowWrap:"anywhere",fontSize:15,marginTop:16}}>{`https://example.com/classes?utm_source=${source}&utm_medium=${medium}&utm_campaign=spring_classes&utm_content=${content}`}</code>
        <p>{note}</p></div>)}</div>
    </section>
    <section><h2>Where do the results appear?</h2><p style={{marginTop:16}}>A UTM builder labels a link. Your destination needs analytics to record the visit. In Google Analytics, check traffic acquisition by session source and medium, then compare the session campaign with your launch name. A booking requires its own confirmation event. A visit alone cannot tell you who bought a class.</p>
    <p style={{marginTop:16}}>Use lowercase labels consistently. Reserve <code>utm_term</code> for a paid search keyword and <code>utm_content</code> for variations of the same creative or placement. If the URL is long, shorten the tagged link last.</p></section>
    <section><h2>Plan your next campaign</h2><Related links={[
      ["UTM guides by channel","/blog/utm"],["Instagram tracking example","/blog/utm-builder-instagram"],
      ["Campaign tags for QR codes","/blog/utm-builder-qr-codes"],["Shorten a campaign link","/features/url-shortener"],
      ["Understand link visits","/features/analytics"],["Create a QR code","/free-qr-code-generator"]
    ]}/></section>
  </div></main><FooterCTA/></>
}
