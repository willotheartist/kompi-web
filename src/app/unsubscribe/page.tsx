import type { Metadata } from "next";
import { validUnsubscribeToken } from "@/lib/broadcasts";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };

/** Confirms an unsubscribe. The click itself never unsubscribes, so link scanners can't do it by accident. */
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ s?: string; t?: string; done?: string }> }) {
  const { s = "", t = "", done } = await searchParams;
  const valid = Boolean(s && t && validUnsubscribeToken(s, t));
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f6f6f3] px-5">
      <div className="w-full max-w-[420px] rounded-[20px] border border-[#e3e5e7] bg-white p-8 text-center text-[#151619]">
        {done === "1" ? (
          <>
            <h1 className="text-[24px] font-semibold tracking-[-0.02em]">You&apos;re unsubscribed</h1>
            <p className="mt-2 text-[15px] text-[#5a5e65]">You won&apos;t get these emails any more.</p>
          </>
        ) : done === "0" || !valid ? (
          <>
            <h1 className="text-[24px] font-semibold tracking-[-0.02em]">This link didn&apos;t work</h1>
            <p className="mt-2 text-[15px] text-[#5a5e65]">Use the Unsubscribe link in the latest email you received.</p>
          </>
        ) : (
          <form method="post" action="/api/unsubscribe">
            <input type="hidden" name="s" value={s} />
            <input type="hidden" name="t" value={t} />
            <input type="hidden" name="from" value="page" />
            <h1 className="text-[24px] font-semibold tracking-[-0.02em]">Unsubscribe?</h1>
            <p className="mt-2 text-[15px] text-[#5a5e65]">You&apos;ll stop getting emails from this sender.</p>
            <button className="mt-6 h-12 w-full rounded-[12px] bg-[#151619] text-[15px] font-medium text-white">Unsubscribe</button>
          </form>
        )}
      </div>
    </main>
  );
}
