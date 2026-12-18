import test from "node:test"
import assert from "node:assert/strict"
import {quoteStore,quoteLink,decideStore,storeCharge,statement,ledgerCsv,activity,cash,reviewLink} from "../src/lib/kompipay/core.ts"
const o={id:"order",stripeAccountId:"acct_seller",stripeCheckoutSessionId:"cs_order",amountCents:45000,currency:"gbp",feeCents:2250,status:"PENDING"}
const s={id:"cs_order",metadata:{kompi:"store",orderId:"order"},status:"complete",payment_status:"paid",amount_total:45000,currency:"gbp"}
const item={id:"a",status:"PAID",title:"Guide",source:"Digital",party:"Guest",currency:"GBP",amount:45000,fee:2250,created:"2026-01-01",paid:"2026-01-02"}
test("Card fees come out of the listed price only once",()=>{
 assert.deepEqual(quoteStore(45000,"FREE"),{amount:45000,fee:2250,beforeProcessing:42750})
 assert.equal(quoteStore(45000,"PRO").fee,0)
 assert.equal(quoteStore(0).fee,0)
 assert.equal(quoteStore(50).fee,3)
 assert.deepEqual(quoteLink(10000,"pro"),{amount:10075,fee:75,bps:75})
 assert.equal(quoteLink(45000,"starter").amount,45450)
 for(const n of [-1,0.01,NaN,Infinity,2**31]) assert.throws(()=>quoteStore(n))
})
test("direct charge stays bound to seller and has stable idempotency per order",()=>{
 const c=storeCharge(o)
 assert.equal(c.options.stripeAccount,o.stripeAccountId)
 assert.equal(c.options.idempotencyKey,storeCharge(o).options.idempotencyKey)
 assert.equal(c.payment_intent_data.application_fee_amount,2250)
 assert.equal("transfer_data" in c.payment_intent_data,false)
 assert.equal("application_fee_amount" in storeCharge({...o,feeCents:0}).payment_intent_data,false)
 for(const change of [{stripeAccountId:null},{feeCents:45001},{amountCents:0}])assert.throws(()=>storeCharge({...o,...change}))
})
test("verified confirmation never accepts a different account, session, amount, currency or order",()=>{
 assert.equal(decideStore(o,s,o.stripeAccountId),"paid")
 assert.throws(()=>decideStore(o,s,"acct_other"))
 for(const change of [{id:"other"},{amount_total:1},{currency:"usd"},{metadata:null},{metadata:{kompi:"store",orderId:"other"}}])assert.throws(()=>decideStore(o,{...s,...change},o.stripeAccountId))
})
test("bank delays, async failure, expiry and redelivery",()=>{
 const bank={...s,payment_status:"unpaid"}
 assert.equal(decideStore(o,bank,o.stripeAccountId),"wait")
 assert.equal(decideStore(o,bank,o.stripeAccountId,true),"cancel")
 assert.equal(decideStore(o,{...bank,status:"expired"},o.stripeAccountId),"cancel")
 assert.equal(decideStore(o,{...s,payment_status:"no_payment_required"},o.stripeAccountId),"wait")
 for(const status of ["PAID","CANCELLED","FREE","REFUNDED"])assert.equal(decideStore({...o,status},s,o.stripeAccountId),"ignore")
})
test("gross revenue excludes free, refunded, pending and foreign orders",()=>{
 const rows=[item,{...item,currency:"USD"},{...item,status:"REFUNDED"},{...item,status:"FREE"},{...item,status:"PENDING"},{...item,status:"PENDING",bankPending:true}]
 assert.deepEqual(statement(rows,"gbp"),{gross:45000,fees:2250,beforeProcessing:42750,paid:1,open:45000,processing:45000,refunded:45000,review:0})
 assert.equal(activity({...item,needsReview:true}),"Check delivery")
 assert.match(cash(500,"JPY"),/500/)
})
test("CSV neutralises formula cells, escapes quotes and uses major units",()=>{
 const csv=ledgerCsv([{...item,party:' =cmd',title:'A "B"'},{...item,currency:"JPY"}])
 assert.ok(csv.includes("' =cmd"));assert.ok(csv.includes('A ""B""'));assert.ok(csv.includes("427.50"));assert.ok(csv.includes('"42750"'))
})

test("review unstarted requests only after 48 hours, never while a payment may be processing",()=>{
 const link={...item,status:"REQUIRES_PAYMENT",paid:null}
 const at=Date.parse(link.created)+48*3600_000
 assert.equal(reviewLink(link,at-1),false)
 assert.equal(reviewLink(link,at),true)
 assert.equal(reviewLink({...link,bankPending:true},at),false)
 for(const status of ["PAID","CANCELLED","PENDING","FAILED","REFUNDED","DRAFT"])assert.equal(reviewLink({...link,status},at),false)
})
