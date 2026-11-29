"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, BadgeCheck, Clock, Landmark, Loader2, Lock, ShoppingBag, UserRound, Wallet } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, buttonStyles } from "@/components/dashboard/ui";
import { CURRENCIES, formatMoney } from "@/lib/store";
import { EmbeddedNotices, EmbeddedOnboarding, STRIPE_PUBLISHABLE_KEY } from "./embedded-connect";

type Props = {
  started: boolean;
  chargesEnabled: boolean;
  detailsSubmitted: boolean;
  currency: string;
  plan: string;
  feePercent: number;
  earnedCents: number;
  sales: number;
};

const COUNTRIES: [string, string][] = [
  ["GB", "United Kingdom"], ["US", "United States"], ["IE", "Ireland"], ["FR", "France"], ["ES", "Spain"], ["DE", "Germany"], ["IT", "Italy"], ["NL", "Netherlands"], ["PT", "Portugal"], ["BE", "Belgium"], ["SE", "Sweden"], ["DK", "Denmark"], ["NO", "Norway"], ["FI", "Finland"], ["PL", "Poland"], ["AT", "Austria"], ["CH", "Switzerland"], ["CA", "Canada"], ["AU", "Australia"], ["NZ", "New Zealand"], ["AE", "United Arab Emirates"], ["SG", "Singapore"], ["JP", "Japan"],
];

export function PayoutsClient({ started, chargesEnabled, detailsSubmitted, currency: initialCurrency, feePercent, earnedCents, sales }: Props) {
  const [busy, setBusy] = useState<"connect" | "dashboard" | null>(null);
  const [country, setCountry] = useState("GB");
  const [currency, setCurrency] = useState(initialCurrency);
  const [setupOpen, setSetupOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const router = useRouter();
  const embedded = Boolean(STRIPE_PUBLISHABLE_KEY);

  // Inside Kompi when Stripe's embedded form is available; otherwise Stripe's hosted page.
  function start() {
    if (embedded) {
      setLoaded(false);
      setSetupOpen(true);
    } else go("connect");
  }

  async function go(kind: "connect" | "dashboard") {
    setBusy(kind);
    try {
      const res = await fetch(kind === "connect" ? "/api/store/connect" : "/api/store/connect/dashboard", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(kind === "connect" && !started ? { country } : {}) });
      const json = await res.json();
      if (!res.ok || !json.url) throw new Error(json.error || "Something went wrong");
      window.location.href = json.url;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
      setBusy(null);
    }
  }

  async function saveCurrency(next: string) {
    setCurrency(next);
    const res = await fetch("/api/store/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ storeCurrency: next }) });
    if (res.ok) toast.success(`Prices are now in ${next.toUpperCase()}`);
    else toast.error("Couldn't change currency");
  }

  const state = chargesEnabled ? "live" : started && detailsSubmitted ? "review" : started ? "unfinished" : "none";

  return (
    <div>
      <PageHeader eyebrow="Earn" icon={Wallet} title="Payouts" description="Kompi uses Stripe to take payments and send money to your bank." />

      {setupOpen && embedded && state !== "live" ? (
        <section className="mb-5 overflow-hidden rounded-[16px] border border-[#E3E5E7] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDEEF0] px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-[11px] bg-[#F3F4F5] text-[#151619]">
                <Wallet size={19} />
              </span>
              <div>
                <p className="text-[16px] font-medium tracking-[-0.02em] text-[#151619]">Set up payouts</p>
                <p className="flex items-center gap-1.5 text-[12.5px] text-[#80858C]">
                  <Lock size={11} /> Secured by Stripe. Kompi never sees your bank or ID details.
                </p>
              </div>
            </div>
            <button type="button" className={buttonStyles.secondary} onClick={() => setSetupOpen(false)}>
              Do this later
            </button>
          </div>
          <div className="relative min-h-[420px] px-4 py-5 sm:px-8 sm:py-7">
            {!loaded && (
              <div className="absolute inset-0 grid place-items-center text-[14px] text-[#80858C]">
                <span className="flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" /> Loading secure form…
                </span>
              </div>
            )}
            <div className="mx-auto max-w-[620px]">
              <EmbeddedOnboarding
                country={state === "none" ? country : undefined}
                onReady={() => setLoaded(true)}
                onExit={() => {
                  setSetupOpen(false);
                  toast.success("Thanks! We'll let you know as soon as payouts are on.");
                  router.refresh();
                }}
                onError={(m) => {
                  toast.error(m);
                  setSetupOpen(false);
                }}
              />
            </div>
          </div>
        </section>
      ) : (
        <section className="mb-5 overflow-hidden rounded-[16px] border border-[#E3E5E7] bg-white">
          <div className="flex flex-wrap items-start gap-4 p-5 sm:p-6">
            <span className={`grid size-12 shrink-0 place-items-center rounded-[12px] ${state === "live" ? "bg-[#E9F8EF] text-[#12924A]" : state === "review" ? "bg-[#FFF3E2] text-[#C46A07]" : "bg-[#F3F4F5] text-[#151619]"}`}>
              {state === "live" ? <BadgeCheck size={22} /> : state === "review" ? <Clock size={22} /> : <Wallet size={22} />}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[18px] font-medium tracking-[-0.02em] text-[#151619]">
                {state === "live" ? "Payouts are on" : state === "review" ? "Stripe is checking your details" : state === "unfinished" ? "Finish setting up payouts" : "Get paid for what you sell"}
              </h2>
              <p className="mt-1 text-[14.5px] leading-relaxed text-[#696C72]">
                {state === "live"
                  ? "You can sell paid products. Money lands in your bank on a rolling schedule."
                  : state === "review"
                    ? "This usually takes a few minutes. You can keep building products in the meantime."
                    : state === "unfinished"
                      ? "A couple more details and you're ready to take payments."
                      : "Takes about 5 minutes. Free products and lead magnets already work without it."}
              </p>
            </div>
            {(state === "live" || state === "review") && (
              <button type="button" className={buttonStyles.secondary} onClick={() => go("dashboard")} disabled={busy !== null}>
                {busy === "dashboard" ? <Loader2 size={16} className="animate-spin" /> : null} Balance & payouts <ArrowUpRight size={15} />
              </button>
            )}
          </div>

          {(state === "none" || state === "unfinished") && (
            <>
              <ol className="grid border-t border-[#EDEEF0] sm:grid-cols-3">
                {[
                  { icon: UserRound, title: "Your details", text: "Name, date of birth and address" },
                  { icon: Landmark, title: "Bank account", text: "Where your money is paid out" },
                  { icon: ShoppingBag, title: "Start selling", text: "Publish paid products right away" },
                ].map((step, i) => (
                  <li key={step.title} className={`flex items-start gap-3 px-5 py-4 sm:px-6 ${i ? "border-t border-[#EDEEF0] sm:border-l sm:border-t-0" : ""}`}>
                    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-[#E3E5E7] text-[13px] font-medium text-[#151619]">{i + 1}</span>
                    <span>
                      <span className="flex items-center gap-1.5 text-[14.5px] font-medium text-[#151619]">
                        <step.icon size={15} className="text-[#80858C]" /> {step.title}
                      </span>
                      <span className="text-[13px] text-[#80858C]">{step.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap items-end justify-between gap-3 border-t border-[#EDEEF0] bg-[#FAFAFB] px-5 py-4 sm:px-6">
                {state === "none" ? (
                  <label className="block w-full max-w-xs">
                    <span className="mb-1.5 block text-[13px] font-medium text-[#3C4045]">Where are you based?</span>
                    <select value={country} onChange={(e) => setCountry(e.target.value)} className="h-11 w-full rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[15px] outline-none focus:border-[#151619]">
                      {COUNTRIES.map(([code, name]) => (
                        <option key={code} value={code}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <p className="flex items-center gap-1.5 text-[13px] text-[#80858C]">
                    <Lock size={12} /> Secured by Stripe
                  </p>
                )}
                <button type="button" className={buttonStyles.primary} onClick={start} disabled={busy !== null}>
                  {busy === "connect" ? <Loader2 size={16} className="animate-spin" /> : null}
                  {state === "unfinished" ? "Continue setup" : "Set up payouts"}
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {embedded && (state === "live" || state === "review") && (
        <div className="mb-5">
          <EmbeddedNotices />
        </div>
      )}

      <div className="mb-5 grid gap-5 sm:grid-cols-2">
        <section className="rounded-[16px] border border-[#E3E5E7] bg-white p-5 sm:p-6">
          <p className="text-[13px] text-[#80858C]">Earned on Kompi</p>
          <p className="mt-1 text-[30px] font-medium tracking-[-0.04em] text-[#151619]">{formatMoney(earnedCents, currency)}</p>
          <p className="text-[13px] text-[#A3A7AD]">
            {sales} paid order{sales === 1 ? "" : "s"} · after Kompi fees, before Stripe fees
          </p>
        </section>
        <section className="rounded-[16px] border border-[#E3E5E7] bg-white p-5 sm:p-6">
          <p className="text-[13px] text-[#80858C]">Kompi fee</p>
          <p className="mt-1 text-[30px] font-medium tracking-[-0.04em] text-[#151619]">{feePercent}%</p>
          <p className="text-[13px] text-[#A3A7AD]">
            {feePercent ? (
              <>
                0% on paid plans.{" "}
                <Link href="/dashboard/settings/billing" className="font-medium text-[#151619] underline underline-offset-2">
                  Upgrade
                </Link>
              </>
            ) : (
              "Your plan keeps 100% of every sale."
            )}
          </p>
        </section>
      </div>

      <section className="rounded-[16px] border border-[#E3E5E7] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[15px] font-medium text-[#151619]">Store currency</p>
            <p className="text-[13.5px] text-[#696C72]">New products, and products with no sales yet, are priced in this currency.</p>
          </div>
          <select value={currency} onChange={(e) => saveCurrency(e.target.value)} className="h-11 rounded-[10px] border border-[#E3E5E7] bg-white px-3 text-[15px] outline-none focus:border-[#151619]">
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c.toUpperCase()}
              </option>
            ))}
          </select>
        </div>
      </section>
    </div>
  );
}
