/**
 * KompiPay commerce core v1. Imported locally in both services.
 * No credentials, network, database or browser globals in this file.
 * Store amount is the final buyer price. The platform split comes out of it.
 */
export const ENGINE_VERSION = "kompipay-v1"
export const STORE_FREE_PERCENT = 5

export function kompiPercent(plan?: string | null) {
  return !plan || plan === "FREE" ? STORE_FREE_PERCENT : 0
}

function minor(n: number) {
  if (!Number.isSafeInteger(n) || n < 0 || n > 2_147_483_647) throw new Error("Invalid amount")
  return n
}

export function quoteStore(total: number, plan?: string | null) {
  const amount = minor(total)
  const fee = Math.round(amount * kompiPercent(plan) / 100)
  return { amount, fee, beforeProcessing: amount - fee }
}

/** Standalone links have their own published terms. They are never applied to Card sales. */
export function quoteLink(subtotal: number, plan: string) {
  const bps = plan.toLowerCase() === "pro" ? 75 : 100
  const fee = Math.round(minor(subtotal) * bps / 10_000)
  return { amount: minor(subtotal + fee), fee, bps }
}

/** The application fee and seller are fixed by the order. Don't pass client-supplied fees or accounts. */
export function storeCharge(o: { id: string; stripeAccountId: string | null; amountCents: number; feeCents: number; currency: string }) {
  if (!o.id || !o.stripeAccountId?.startsWith("acct_") || !minor(o.amountCents)
      || minor(o.feeCents) > o.amountCents || !/^[a-z]{3}$/i.test(o.currency)) throw new Error("Invalid seller order")
  const metadata = { orderId: o.id, kompi: "store", engine: ENGINE_VERSION }
  return {
    metadata,
    payment_intent_data: { metadata, ...(o.feeCents ? { application_fee_amount: o.feeCents } : {}) },
    options: { stripeAccount: o.stripeAccountId, idempotencyKey: ENGINE_VERSION + ":" + o.id }
  }
}

type Stored = { id: string; status: string; stripeAccountId: string | null; stripeCheckoutSessionId: string | null; amountCents: number; currency: string }
type Confirm = { id: string; status: string | null; payment_status: string; amount_total: number | null; currency: string | null; metadata?: Record<string,string> | null }

/** Only call with a verified webhook or a session retrieved with the seller's account scope. */
export function decideStore(o: Stored, s: Confirm, account: string, failed = false) {
  if (o.status !== "PENDING") return "ignore"
  if (!account || o.stripeAccountId !== account || s.id !== o.stripeCheckoutSessionId ||
      s.metadata?.kompi !== "store" || s.metadata.orderId !== o.id) throw new Error("Checkout does not match order")
  if (s.payment_status === "paid") {
    if (!o.amountCents || s.amount_total !== o.amountCents || s.currency?.toUpperCase() !== o.currency.toUpperCase()) {
      throw new Error("Checkout amount or currency mismatch")
    }
    return "paid"
  }
  if (failed || s.status === "expired") return "cancel"
  return "wait"
}

export type MoneyRow = {
  id: string; title: string; party: string; source: string; status: string
  amount: number; fee: number; currency: string; created: string; paid: string | null
  href?: string; needsReview?: boolean; bankPending?: boolean
}
export function scaleFor(currency: string) {
  return ["JPY", "KRW"].includes(currency.toUpperCase()) ? 1 : 100
}
export function cash(amount: number, currency: string) {
  return new Intl.NumberFormat("en-GB",{style:"currency",currency}).format(amount / scaleFor(currency))
}
export function activity(r: MoneyRow) {
  if (r.needsReview) return "Check delivery"
  if (r.status === "PAID") return "Paid"
  if (r.status === "REFUNDED") return "Refunded"
  if (r.status === "CANCELLED") return "Cancelled"
  if (r.status === "FREE") return "Free"
  if (r.status === "FAILED") return "Failed"
  if (r.bankPending) return "Checkout started"
  if (r.status === "PENDING" || r.status === "REQUIRES_PAYMENT") return "Open"
  return "Draft"
}
/** Review only. An unstarted link might never have been sent. Never send a reminder automatically. */
export function reviewLink(r: MoneyRow, asOf: number) {
  return r.status === "REQUIRES_PAYMENT" && !r.bankPending && !r.needsReview &&
    Date.parse(r.created) <= asOf - 48 * 3600_000
}

export function statement(rows: MoneyRow[], currency: string) {
  let gross = 0, fees = 0, paid = 0, open = 0, processing = 0, refunded = 0, review = 0
  for (const r of rows) {
    if (r.currency.toUpperCase() !== currency.toUpperCase()) continue
    if (r.status === "PAID") {
      gross += minor(r.amount)
      fees += minor(r.fee)
      paid++
    } else if (r.status === "REFUNDED") refunded += r.amount
    else if (r.bankPending) processing += r.amount
    else if (r.status === "PENDING" || r.status === "REQUIRES_PAYMENT") open += r.amount
    if (r.needsReview) review++
  }
  return { gross, fees, beforeProcessing: gross - fees, paid, open, refunded, review, processing }
}

export function ledgerCsv(rows: MoneyRow[]) {
  const cell = (value: string) => {
    const clean = value.replace(/[\u0000-\u001f]/g, " ")
    return '"' + (/^\s*[=+@-]/.test(clean) ? "'" : "") + clean.replace(/"/g, '""') + '"'
  }
  return [["Reference","Product","Customer","Source","Status","Action","Currency","Order amount","Paid platform fee","Paid less platform fee","Created UTC","Paid UTC"],
    ...rows.map(r => {
      const format = (v: number) => (v / scaleFor(r.currency)).toFixed(scaleFor(r.currency) === 1 ? 0 : 2)
      return [r.id,r.title,r.party,r.source,r.status,activity(r),r.currency.toUpperCase(),format(r.amount),
        r.status === "PAID" ? format(r.fee) : "",r.status === "PAID" ? format(r.amount-r.fee) : "",r.created,r.paid || ""]
    })].map(line=>line.map(cell).join(",")).join("\r\n")
}
