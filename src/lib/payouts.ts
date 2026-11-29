/** Where a seller is in Stripe payout setup. Pure, so it can be tested and shared by server and client. */

export type ConnectSnapshot = {
  started: boolean;
  detailsSubmitted: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  hasBank: boolean;
  /** Requirements Stripe needs now, and ones already overdue. */
  currentlyDue: number;
  pastDue: number;
  disabledReason: string | null;
};

export type PayoutPhase = "none" | "unfinished" | "review" | "attention" | "live";
export type StepId = "account" | "details" | "bank" | "review" | "live";
export type StepState = "done" | "current" | "todo";

export function payoutPhase(s: ConnectSnapshot): PayoutPhase {
  if (!s.started) return "none";
  if (s.chargesEnabled && s.payoutsEnabled && s.pastDue === 0) return "live";
  if (!s.detailsSubmitted) return "unfinished";
  const blocked = s.pastDue > 0 || (s.disabledReason?.startsWith("requirements.past_due") ?? false) || s.disabledReason === "rejected.other";
  return blocked ? "attention" : "review";
}

export const PAYOUT_STEPS: StepId[] = ["account", "details", "bank", "review", "live"];

export function payoutSteps(s: ConnectSnapshot): { id: StepId; state: StepState }[] {
  const phase = payoutPhase(s);
  const done: Record<StepId, boolean> = {
    account: s.started,
    details: s.detailsSubmitted,
    bank: s.hasBank || s.detailsSubmitted,
    review: s.chargesEnabled && s.payoutsEnabled,
    live: phase === "live",
  };
  let currentSet = false;
  return PAYOUT_STEPS.map((id) => {
    if (done[id]) return { id, state: "done" as const };
    if (!currentSet) {
      currentSet = true;
      return { id, state: "current" as const };
    }
    return { id, state: "todo" as const };
  });
}

/** "Daily, 7 days after each sale" / "Weekly on Monday" — plain words for a Stripe payout schedule. */
export function describeSchedule(schedule: { interval: string; delayDays?: number | null; weeklyAnchor?: string | null; monthlyAnchor?: number | null } | null): string | null {
  if (!schedule) return null;
  const delay = schedule.delayDays ? `, ${schedule.delayDays} day${schedule.delayDays === 1 ? "" : "s"} after each sale` : "";
  switch (schedule.interval) {
    case "daily":
      return `Daily${delay}`;
    case "weekly":
      return schedule.weeklyAnchor ? `Weekly on ${schedule.weeklyAnchor[0].toUpperCase()}${schedule.weeklyAnchor.slice(1)}` : "Weekly";
    case "monthly":
      return schedule.monthlyAnchor ? `Monthly on day ${schedule.monthlyAnchor}` : "Monthly";
    case "manual":
      return "When you ask for one";
    default:
      return null;
  }
}
