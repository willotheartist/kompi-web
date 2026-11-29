import type Stripe from "stripe";
import { requireUser, getActiveWorkspace } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { storeFeePercent } from "@/lib/store";
import { syncConnectAccount } from "@/lib/store-server";
import { getStripe } from "@/lib/stripe";
import { describeSchedule, type ConnectSnapshot } from "@/lib/payouts";
import { PayoutsClient, type BankInfo } from "@/components/store/payouts-client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Payouts" };

const DAY = 86_400_000;

/** Midnight UTC, 29 days ago: the start of a 30-day window ending today. */
function windowStart() {
  const d = new Date(Date.now() - 29 * DAY);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/** Ask Stripe for the live account, but never hold the page up for long. */
async function fetchAccount(id: string): Promise<Stripe.Account | null> {
  try {
    return await Promise.race([getStripe().accounts.retrieve(id), new Promise<null>((r) => setTimeout(() => r(null), 2500))]);
  } catch {
    return null;
  }
}

export default async function PayoutsPage() {
  const user = await requireUser();
  const workspace = await getActiveWorkspace(user.id);
  if (!workspace) return null;
  const accountId = workspace.stripeConnectAccountId;
  const since = windowStart();

  const [account, paid, recent] = await Promise.all([
    accountId ? fetchAccount(accountId) : null,
    prisma.order.aggregate({ where: { workspaceId: workspace.id, status: "PAID" }, _sum: { amountCents: true, feeCents: true }, _count: { _all: true } }),
    prisma.order.findMany({ where: { workspaceId: workspace.id, status: "PAID", paidAt: { gte: since } }, select: { amountCents: true, feeCents: true, paidAt: true } }),
  ]);

  // Keep the stored flags in step with Stripe so the store and checkout agree with this page.
  if (account && (Boolean(account.charges_enabled) !== workspace.connectChargesEnabled || Boolean(account.details_submitted) !== workspace.connectDetailsSubmitted)) {
    await syncConnectAccount(account).catch(() => {});
  }

  const chargesEnabled = account ? Boolean(account.charges_enabled) : workspace.connectChargesEnabled;
  const detailsSubmitted = account ? Boolean(account.details_submitted) : workspace.connectDetailsSubmitted;
  const external = account?.external_accounts?.data?.[0] as (Stripe.BankAccount | Stripe.Card | undefined);
  const bank: BankInfo | null = external
    ? external.object === "bank_account"
      ? { kind: "bank", name: external.bank_name ?? "Bank account", last4: external.last4, currency: external.currency }
      : { kind: "card", name: external.brand ?? "Debit card", last4: external.last4, currency: external.currency ?? null }
    : null;
  const s = account?.settings?.payouts?.schedule;
  const snapshot: ConnectSnapshot = {
    started: Boolean(accountId),
    detailsSubmitted,
    chargesEnabled,
    payoutsEnabled: account ? Boolean(account.payouts_enabled) : chargesEnabled,
    hasBank: Boolean(bank),
    currentlyDue: account?.requirements?.currently_due?.length ?? 0,
    pastDue: account?.requirements?.past_due?.length ?? 0,
    disabledReason: account?.requirements?.disabled_reason ?? null,
  };

  // Daily takings for the last 30 days, oldest first.
  const daily = Array.from({ length: 30 }, () => 0);
  for (const o of recent) {
    if (!o.paidAt) continue;
    const i = Math.floor((o.paidAt.getTime() - since.getTime()) / DAY);
    if (i >= 0 && i < 30) daily[i] += o.amountCents - o.feeCents;
  }

  return (
    <PayoutsClient
      snapshot={snapshot}
      bank={bank}
      schedule={describeSchedule(s ? { interval: s.interval, delayDays: s.delay_days, weeklyAnchor: s.weekly_anchor ?? null, monthlyAnchor: s.monthly_anchor ?? null } : null)}
      currency={workspace.storeCurrency}
      feePercent={storeFeePercent(workspace.plan)}
      earnedCents={(paid._sum.amountCents ?? 0) - (paid._sum.feeCents ?? 0)}
      sales={paid._count._all}
      daily={daily}
      recentSales={recent.length}
    />
  );
}
