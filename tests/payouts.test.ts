import assert from "node:assert/strict";
import { test } from "node:test";
import { describeSchedule, payoutPhase, payoutSteps, type ConnectSnapshot } from "../src/lib/payouts";

const base: ConnectSnapshot = { started: false, detailsSubmitted: false, chargesEnabled: false, payoutsEnabled: false, hasBank: false, currentlyDue: 0, pastDue: 0, disabledReason: null };
const states = (s: ConnectSnapshot) => payoutSteps(s).map((x) => x.state[0]).join("");

test("payout phase follows Stripe's account flags", () => {
  assert.equal(payoutPhase(base), "none");
  assert.equal(payoutPhase({ ...base, started: true }), "unfinished");
  assert.equal(payoutPhase({ ...base, started: true, detailsSubmitted: true }), "review");
  assert.equal(payoutPhase({ ...base, started: true, detailsSubmitted: true, pastDue: 2 }), "attention");
  assert.equal(payoutPhase({ ...base, started: true, detailsSubmitted: true, chargesEnabled: true, payoutsEnabled: true }), "live");
  // Can take payments but payouts are still being checked.
  assert.equal(payoutPhase({ ...base, started: true, detailsSubmitted: true, chargesEnabled: true }), "review");
});

test("exactly one step is current until payouts are live", () => {
  assert.equal(states(base), "ctttt");
  assert.equal(states({ ...base, started: true }), "dcttt");
  assert.equal(states({ ...base, started: true, hasBank: true }), "dcdtt");
  assert.equal(states({ ...base, started: true, detailsSubmitted: true }), "dddct");
  assert.equal(states({ ...base, started: true, detailsSubmitted: true, chargesEnabled: true, payoutsEnabled: true }), "ddddd");
});

test("payout schedules read as plain words", () => {
  assert.equal(describeSchedule({ interval: "daily", delayDays: 7 }), "Daily, 7 days after each sale");
  assert.equal(describeSchedule({ interval: "weekly", weeklyAnchor: "monday" }), "Weekly on Monday");
  assert.equal(describeSchedule({ interval: "monthly", monthlyAnchor: 1 }), "Monthly on day 1");
  assert.equal(describeSchedule({ interval: "manual" }), "When you ask for one");
  assert.equal(describeSchedule(null), null);
});
