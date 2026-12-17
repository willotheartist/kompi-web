import { Trail, Related } from "@/components/marketing/guide-layout";
// src/app/tools/image-to-pdf/page.tsx
import type { Metadata } from "next";

import { ImageToPdf } from "@/components/tools/ImageToPdf";
import { FooterCTA } from "@/components/footer-cta";

export const metadata: Metadata = {
  alternates: { canonical: "https://kompi.app/tools/image-to-pdf" },
  title: "Image to PDF converter",
  description: "Combine photos or scans into one PDF. Check the page order and download the finished document for a menu, a lookbook or a client handout.",
};

const faqs = [
  {
    question: "What does the image to PDF tool do?",
    answer:
      "It lets you combine multiple images into a single, scrollable PDF. You control the order, orientation, and margins so it feels intentional, not like a random export.",
  },
  {
    question: "Which image formats are supported?",
    answer:
      "You can upload common formats like JPG, PNG, and WebP. Once combined, they’re exported as a single PDF you can attach to a Kompi link or QR code.",
  },
  {
    question: "Is there a limit on the number of images?",
    answer:
      "In most use cases, people combine between 3 and 30 images. Exact limits depend on your Kompi plan and file sizes, but this tool is designed for real-world sets, not just single images.",
  },
  {
    question: "Will my images lose quality?",
    answer:
      "The goal is to balance reasonable file size with a crisp viewing experience. Menus, screenshots, and product shots will remain easy to read on mobile and desktop.",
  },
  {
    question: "Can I reorder images before exporting?",
    answer:
      "Yes. Drag-and-drop reordering is available inside your Kompi dashboard. This public version focuses on the layout preview so you can test the flow first.",
  },
  {
    question: "Do I need a Kompi account to use this?",
    answer:
      "You can try the layout and flow for free without signing up. To actually generate and save PDFs as part of your workspace, you’ll need a Kompi account.",
  },
  {
    question: "How does this fit with QR menus and link pages?",
    answer:
      "Once your images are in a PDF, you can hook that file up to a Kompi link or QR menu so visitors always see the latest version from one URL.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Kompi Image to PDF Converter",
  url: "https://kompi.app/tools/image-to-pdf",
  applicationCategory: "UtilitiesApplication",
  description:
    "Combine multiple images into a single, clean PDF for menus, product galleries, and client previews.",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function PublicImageToPdfPage() {
  return (
    <main className="min-h-screen bg-[#F7F7F3] text-foreground">
      {/* HERO */}
      <section className="kg" style={{background:"transparent",paddingBottom:30}}>
        <div className="kg-wrap" style={{maxWidth:940}}>
          <Trail items={[["Free tools","/tools"],["Image to PDF converter","/tools/image-to-pdf"]]}/>
          <h1 style={{maxWidth:"none",fontSize:"clamp(42px,5vw,70px)",margin:"22px 0 15px"}}>Image to PDF converter</h1>
          <p className="kg-lede">Combine photos or scans into one PDF. Check the page order and download the finished document for a menu, a lookbook or a client handout.</p>
        </div>
      </section>

      {/* TOOL SECTION */}
      <section
        id="image-to-pdf-tool"
        className="bg-[#F7F7F3] px-4 pb-20 pt-0 sm:px-6 lg:px-8 scroll-mt-32"
      >
        <div className="mx-auto max-w-3xl rounded-[2rem] bg-[#1E2330] p-[1px] shadow-xl shadow-[#1E2330]/30">
          <div className="rounded-[1.9rem] bg-[#FFFFFF] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
            <ImageToPdf variant="public" />
          </div>
        </div>
      </section>
      <aside className="kg" style={{background:"transparent",padding:"0 0 54px"}}>
        <div className="kg-wrap" style={{maxWidth:940}}>
          <h2 style={{marginBottom:16}}>Share the finished PDF</h2>
          <p>For a café menu, put today’s prices on the first page and open the file on a phone. If you plan to replace it next month, use a stable public address or an editable QR destination.</p><Related links={[["Share a PDF by link","/tools/pdf-converter"],["Create a restaurant QR code","/qr-code/for-restaurant"]]}/>
        </div>
      </aside>

      {/* USE-CASE CARDS */}
      <section className="bg-[#FFFFFF] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-12">
          <div className="space-y-4 text-center">
            <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-[#1E2330] sm:text-sm">
              A BETTER WAY TO SEND IMAGE SETS
            </h2>
            <p className="text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl">
              One PDF beats twenty screenshots in a row.
            </p>
            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#4B5563] sm:text-base">
              Instead of sending a flood of individual images, bundle them into
              a single PDF that feels more intentional and easier to save.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-3xl bg-[#F7F7F3] p-7 shadow-sm ring-1 ring-[#E3F2FF]">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                  MENUS & PRINT BOARDS
                </p>
                <h3 className="text-xl font-semibold text-[#1E2330] sm:text-2xl">
                  Multi-page menus in one tap
                </h3>
                <p className="text-sm text-[#4B5563] sm:text-base">
                  Stitch your cocktail list, food menu, and specials into one
                  PDF that guests can scroll through easily.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl bg-[#F4C6FF] p-7 shadow-lg shadow-[#F4C6FF]/40 ring-2 ring-[#1E2330]">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#1E2330] px-3 py-1 text-[11px] font-semibold text-[#F7F7F3]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A3CF3D]" />
                  Recommended
                </div>
                <h3 className="text-xl font-semibold text-[#1E2330] sm:text-2xl">
                  Product shot lookbooks
                </h3>
                <p className="text-sm text-[#111827] sm:text-base">
                  Compile product angles or campaign shots into a PDF you can
                  share with clients, stylists, or collaborators.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl bg-[#E3F2FF] p-7 shadow-sm ring-1 ring-[#9BDFD1]">
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#006B81]">
                  CLIENT REVIEWS
                </p>
                <h3 className="text-xl font-semibold text-[#1E2330] sm:text-2xl">
                  Storyboards & social mockups
                </h3>
                <p className="text-sm text-[#4B5563] sm:text-base">
                  Send sequences of story frames, ad concepts, or feed mocks as
                  a single, easy-to-comment-on PDF.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SIMPLE FEATURE PANEL */}
      <section className="bg-[#F7F7F3] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl grid gap-10 rounded-3xl bg-white p-8 sm:grid-cols-2 sm:p-12">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#6B7280] sm:text-sm">
              DESIGNED FOR HOW PEOPLE ACTUALLY VIEW PDFs
            </p>
            <h3 className="text-2xl font-semibold text-[#1E2330] sm:text-3xl">
              Make image sets easier to view on mobile.
            </h3>
            <p className="text-sm leading-relaxed text-[#374151] sm:text-base">
              Instead of pinching and zooming on raw images, your audience gets
              a single PDF that scrolls naturally. Great for menus, galleries,
              and visual briefings.
            </p>
          </div>
          <div className="flex items-center justify-center">
            <div className="h-56 w-56 overflow-hidden rounded-[2rem] bg-[#F7F7F3] shadow-md sm:h-72 sm:w-72">
              <div className="flex h-full w-full items-center justify-center text-xs text-[#6B7280]">
                PDF page layout preview
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#FFFFFF] px-4 pb-20 pt-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl gap-14 space-y-10 lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)] lg:space-y-0">
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Questions about the image to PDF converter?
            </h2>
            <p className="text-sm leading-relaxed text-[#4B5563] sm:text-base">
              Here&apos;s what teams and creators usually ask before they start
              bundling images into shareable PDFs.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((item) => (
              <div
                key={item.question}
                className="rounded-2xl border border-[#E3F2FF] bg-[#F7F7F3] p-5 text-sm"
              >
                <h3 className="mb-1 text-sm font-medium text-[#1E2330] sm:text-base">
                  {item.question}
                </h3>
                <p className="text-sm leading-relaxed text-[#4B5563]">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FooterCTA />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}
