import { ArrowUpRight, BarChart3, Eye, Globe2, Mail, MonitorSmartphone, MousePointerClick, Percent, Users } from "lucide-react";
import { safePublicHref, socialHref } from "@/lib/card-content";
import type { CardInsights } from "@/lib/card-insights";
import type { KCardThemeState } from "./kcard-theme-presets";
import { kcardWallpaperStyle } from "./kcard-style";
import { SOCIAL_ICON_MAP } from "./social-networks";
import { PrintButton } from "./print-button";
import type { MediaKit } from "./MediaKitPanel";

export type MediaKitCardData = { title?: string; subtitle?: string; avatarDataUrl?: string | null; theme?: unknown; socials?: string[]; socialUrls?: Record<string, string>; mediaKit?: MediaKit; contactDetails?: { email?: string } };

const compact = (n: number) => new Intl.NumberFormat("en-GB", { notation: n >= 10000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(n);
const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
function countryName(code: string) {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}
const flag = (code: string) => (/^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🌐");

type Props = { name: string; slug: string; data: MediaKitCardData; kit: MediaKit; theme: KCardThemeState; insights: CardInsights | null; showStats: boolean };

/** The one-page media kit brands see. */
export function MediaKitView({ name, slug, data, kit, theme, insights, showStats }: Props) {
  const email = kit.email || data.contactDetails?.email || "";
  const mail = email ? `mailto:${email}?subject=${encodeURIComponent(`Partnership enquiry for ${name}`)}` : null;
  const cardUrl = `/${slug}`;
  const socials = (data.socials ?? [])
    .map((s) => ({ name: s, href: safePublicHref(socialHref(s, data.socialUrls?.[s])), Icon: SOCIAL_ICON_MAP[s] }))
    .filter((s) => s.href && s.name !== "Email" && s.name !== "Phone");

  const totals = insights?.totals;
  const countryTotal = insights?.countries.filter((c) => c.code).reduce((n, c) => n + c.count, 0) ?? 0;
  const countries = (insights?.countries ?? []).filter((c) => c.code).slice(0, 5);
  const deviceTotal = insights?.devices.reduce((n, d) => n + d.count, 0) ?? 0;
  const devices = (insights?.devices ?? []).filter((d) => d.label !== "Unknown").slice(0, 3);
  const hasStats = Boolean(totals && totals.views > 0);
  const rates = (kit.rates ?? []).filter((r) => r.label.trim());
  const updated = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date());

  const stat = (Icon: typeof Eye, label: string, value: string) => (
    <div className="rounded-[16px] border border-[#E9EAEC] p-5">
      <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#80858C]">
        <Icon size={14} /> {label}
      </p>
      <p className="mt-2 text-[30px] font-semibold leading-none tracking-[-0.04em] tabular-nums">{value}</p>
    </div>
  );

  return (
    <main className="min-h-dvh bg-[#F6F6F4] text-[#151619] print:bg-white" style={{ fontFamily: "var(--font-primary), system-ui, sans-serif" }}>
      <div className="mx-auto w-full max-w-[880px] px-4 py-6 sm:px-6 sm:py-10 print:max-w-none print:p-0">
        <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
          <a href={cardUrl} className="text-[13.5px] font-medium text-[#5A5E65] hover:text-[#151619]">
            ← {name}&apos;s Card
          </a>
          <PrintButton />
        </div>

        <article className="overflow-hidden rounded-[28px] border border-[#E6E7E9] bg-white print:rounded-none print:border-0">
          {/* Hero band in the creator's own Card colours. */}
          <div className="h-[120px] sm:h-[150px] print:h-[90px]" style={kcardWallpaperStyle(theme)} />
          <div className="px-6 pb-8 sm:px-10 sm:pb-10">
            <div className="-mt-12 flex flex-wrap items-end justify-between gap-4 sm:-mt-14">
              {data.avatarDataUrl ? (
                <img src={data.avatarDataUrl} alt="" className="size-24 rounded-full border-4 border-white object-cover sm:size-28" />
              ) : (
                <span className="grid size-24 place-items-center rounded-full border-4 border-white bg-[#151619] text-[34px] font-semibold text-white sm:size-28">{name.slice(0, 1).toUpperCase()}</span>
              )}
              {mail && (
                <a href={mail} className="inline-flex h-12 items-center gap-2 rounded-full bg-[#151619] px-5 text-[15px] font-semibold text-white transition-transform active:scale-[0.98] print:hidden">
                  <Mail size={17} /> Work with me
                </a>
              )}
            </div>
            <p className="mt-5 text-[12px] font-medium uppercase tracking-[0.12em] text-[#A2A6AC]">Media kit</p>
            <h1 className="mt-1 text-[clamp(30px,5vw,44px)] font-semibold leading-[1.05] tracking-[-0.045em]">{name}</h1>
            {kit.headline && <p className="mt-2 max-w-[56ch] text-[18px] leading-snug text-[#3C4045]">{kit.headline}</p>}
            {(kit.niches ?? []).length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {kit.niches!.map((n) => (
                  <li key={n} className="rounded-full border border-[#E3E5E7] px-3 py-1 text-[13px] font-medium text-[#3C4045]">
                    {n}
                  </li>
                ))}
              </ul>
            )}
            {socials.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {socials.map(({ name: s, href, Icon }) => (
                  <li key={s}>
                    <a href={href!} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E3E5E7] pl-3 pr-3.5 text-[13.5px] font-medium text-[#151619] transition-colors hover:border-[#151619]">
                      {Icon ? <Icon className="size-4" /> : <Globe2 size={16} />} {s}
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {(kit.about || kit.audience) && (
              <section className="mt-9 grid gap-6 border-t border-[#EDEEF0] pt-8 sm:grid-cols-[1.4fr_1fr]">
                {kit.about && (
                  <div>
                    <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#80858C]">About</h2>
                    <p className="mt-2.5 whitespace-pre-line text-[16px] leading-[1.65] text-[#3C4045]">{kit.about}</p>
                  </div>
                )}
                {kit.audience && (
                  <div>
                    <h2 className="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#80858C]">
                      <Users size={14} /> Audience
                    </h2>
                    <p className="mt-2.5 text-[16px] leading-[1.6] text-[#3C4045]">{kit.audience}</p>
                  </div>
                )}
              </section>
            )}

            {showStats && hasStats && totals && (
              <section className="mt-9 border-t border-[#EDEEF0] pt-8">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#80858C]">
                    <BarChart3 size={14} /> Last 30 days on Kompi
                  </h2>
                  <p className="text-[12.5px] text-[#A2A6AC]">Live from Kompi · {updated}</p>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {stat(Eye, "Page views", compact(totals.views))}
                  {stat(Users, "Visitors", compact(totals.visitors || totals.views))}
                  {stat(MousePointerClick, "Link clicks", compact(totals.clicks))}
                  {stat(Percent, "Click rate", `${Math.round(totals.ctr * 100)}%`)}
                </div>
                {(countries.length > 0 || devices.length > 0) && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {countries.length > 0 && (
                      <div className="rounded-[16px] border border-[#E9EAEC] p-5">
                        <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#80858C]">
                          <Globe2 size={14} /> Top countries
                        </p>
                        <ul className="mt-3 grid gap-2.5">
                          {countries.map((c) => (
                            <li key={c.code}>
                              <div className="flex justify-between text-[14px]">
                                <span>
                                  {flag(c.code)} {countryName(c.code)}
                                </span>
                                <span className="tabular-nums text-[#5A5E65]">{pct(c.count, countryTotal)}%</span>
                              </div>
                              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#F0F1F2]">
                                <div className="h-full rounded-full bg-[#151619]" style={{ width: `${pct(c.count, countryTotal)}%` }} />
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {devices.length > 0 && (
                      <div className="rounded-[16px] border border-[#E9EAEC] p-5">
                        <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-[#80858C]">
                          <MonitorSmartphone size={14} /> Devices
                        </p>
                        <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-[#F0F1F2]">
                          {devices.map((d, i) => (
                            <div key={d.label} className="h-full" style={{ width: `${pct(d.count, deviceTotal)}%`, background: ["#151619", "#80858C", "#C9CCD1"][i] }} />
                          ))}
                        </div>
                        <ul className="mt-3 grid gap-1.5 text-[14px]">
                          {devices.map((d, i) => (
                            <li key={d.label} className="flex items-center gap-2">
                              <span className="size-2.5 rounded-full" style={{ background: ["#151619", "#80858C", "#C9CCD1"][i] }} />
                              <span className="capitalize">{d.label}</span>
                              <span className="ml-auto tabular-nums text-[#5A5E65]">{pct(d.count, deviceTotal)}%</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            <section className="mt-9 grid gap-6 border-t border-[#EDEEF0] pt-8 sm:grid-cols-2">
              <div>
                <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#80858C]">Rates</h2>
                {rates.length ? (
                  <ul className="mt-3 divide-y divide-[#EDEEF0] rounded-[16px] border border-[#E9EAEC]">
                    {rates.map((r, i) => (
                      <li key={i} className="flex items-baseline justify-between gap-4 px-4 py-3 text-[15px]">
                        <span className="text-[#3C4045]">{r.label}</span>
                        <span className="font-semibold tabular-nums">{r.price || "On request"}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2.5 text-[15px] text-[#3C4045]">Rates on request.</p>
                )}
              </div>
              {(kit.brands ?? []).length > 0 && (
                <div>
                  <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#80858C]">Worked with</h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {kit.brands!.map((b) => (
                      <li key={b} className="rounded-[10px] border border-[#E9EAEC] px-3.5 py-2 text-[14.5px] font-semibold tracking-[-0.01em] text-[#3C4045]">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {mail && (
              <section className="mt-9 flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-[#151619] p-6 text-white sm:p-7">
                <div>
                  <p className="text-[19px] font-semibold tracking-[-0.02em]">Let&apos;s make something together.</p>
                  <p className="mt-1 text-[14px] text-white/70">{email}</p>
                </div>
                <a href={mail} className="inline-flex h-11 items-center gap-1.5 rounded-full bg-white px-5 text-[14.5px] font-semibold text-[#151619] print:hidden">
                  Get in touch <ArrowUpRight size={16} />
                </a>
              </section>
            )}
          </div>
        </article>
        <a href="https://kompi.app" className="mx-auto mt-6 block w-fit text-[12.5px] font-medium text-[#80858C] print:hidden">
          Made with Kompi
        </a>
      </div>
    </main>
  );
}
