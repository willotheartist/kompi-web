"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowDownToLine, ArrowUpRight, Check, ChevronDown, Copy, Search, Wallet } from "lucide-react"
import { activity, cash, reviewLink, ledgerCsv, statement, type MoneyRow } from "./core"
import s from "./desk.module.css"

const dateLabel = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" })
function download(rows: MoneyRow[], currency: string) {
  const file = URL.createObjectURL(new Blob(["\ufeff", ledgerCsv(rows)], {type: "text/csv;charset=utf-8"}))
  const a=document.createElement("a")
  a.href=file
  a.download="KompiPay-"+currency+"-"+new Date().toISOString().slice(0,10)+".csv"
  a.click()
  setTimeout(()=>URL.revokeObjectURL(file),1500)
}

function nextStep(row: MoneyRow) {
  if (row.needsReview) return "Payment received. Check the member’s account before recording this sale again."
  if (row.bankPending) return "Checkout started. Verify the payment status before requesting payment again."
  if (row.status === "REQUIRES_PAYMENT") return "Confirm the link was sent and is still unpaid before following up. A draft becomes available after 48 hours without a checkout."
  if (row.status === "PENDING") return "Checkout is open or awaiting confirmation. Check the payment status before contacting the buyer."
  if (row.status === "REFUNDED") return "Full refund recorded. Check Stripe for any fees retained."
  if (row.status === "FAILED") return "Check the reason for failure before retrying."
  return "Use the order reference to reconcile this entry with its original record."
}

export function MoneyDesk({rows,store,asOf,limited}: {rows: MoneyRow[]; store: boolean; asOf: number; limited:boolean}) {
  const codes=Array.from(new Set(rows.map(r=>r.currency.toUpperCase()))).sort()
  const [code,chooseCode]=useState("")
  const currency=codes.includes(code)?code:codes[0]||"GBP"
  const [days,setDays]=useState("all")
  const [filter,setFilter]=useState("All")
  const [search,setSearch]=useState("")
  const [limit,setLimit]=useState(25)
  const [copy,setCopy]=useState("")
  const [expanded,expand]=useState("")
  const reset=()=>{setFilter("All");setSearch("");setLimit(25);expand("");setCopy("")}
  const eligible=rows.filter(r=>r.currency.toUpperCase()===currency && (days==="all" || Date.parse(r.created)>=asOf-Number(days)*86400000))
  const totals=statement(eligible,currency)
  const toReview=store?[]:eligible.filter(r=>reviewLink(r,asOf))
  const reviewTotal=toReview.reduce((sum,r)=>sum+r.amount,0)
  const money=(v:number)=>cash(v,currency)
  const query=search.trim().toLowerCase()
  const visible=eligible.filter(r=>(filter==="All"||(filter==="Review links"?reviewLink(r,asOf):filter===activity(r))) && (!query || [r.id,r.party,r.title,r.source].some(v=>v.toLowerCase().includes(query))))
  const sources=new Map<string,number>()
  for(const r of eligible) if(r.status==="PAID") sources.set(r.source,(sources.get(r.source)||0)+r.amount)
  const ranked=Array.from(sources).sort((a,b)=>b[1]-a[1])
  const statuses=Array.from(new Set(eligible.map(activity))).sort()
  const actionUrl=store?"/dashboard/earn/products":"/dashboard/create"
  return <div className={s.wrap} data-store={store?"yes":"no"}>
    <div className={s.head}>
      <div><h1>{store?"KompiPay":"Collections"}</h1>
        <p>{store?"Track sales and fees from your Kompi store.":"Review payment requests and studio sales that need attention."}</p>
      </div>
      <div className={s.actions}>
        <select aria-label="Filter currency" value={currency} onChange={e=>{chooseCode(e.target.value);reset()}}>
          {(codes.length?codes:["GBP"]).map(c=><option key={c}>{c}</option>)}
        </select>
        <select aria-label="Order creation period" value={days} onChange={e=>{setDays(e.target.value);reset()}}>
          <option value="all">All loaded</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option>
        </select>
        <button type="button" className={s.black} disabled={!visible.length} onClick={()=>download(visible,currency)}><ArrowDownToLine size={17}/> Export CSV</button>
      </div>
    </div>
    {limited && <p role="status" className={s.warning}>Only the latest 2,000 orders are loaded. Filters and totals apply to this selection.</p>}
    <div className={s.top}>
      <section className={s.summary}>
        <div className={s.flex}><span>{store?"Sales after platform fees":"Payments received"}</span><Wallet size={21}/></div>
        <strong>{money(store?totals.beforeProcessing:totals.gross)}</strong>
        <p>{totals.paid} paid · {currency} · Before Stripe processing costs</p>
        <div className={s.stats}>
          <div><span>{store?"Paid volume":"Open requests"}</span><b>{money(store?totals.gross:totals.open)}</b></div>
          <div><span>Platform fees</span><b>{money(totals.fees)}</b></div>
          <div><span>{store?"Full refunds":"Checkout started"}</span><b>{money(store?totals.refunded:totals.processing)}</b></div>
        </div>
      </section>
      <section className={s.split}>
        <h2>{store?"Sales by product type":"Paid by source"}</h2>
        {!ranked.length && <p>Confirmed payments will appear here.</p>}
        {ranked.map(([source,value])=><div key={source} className={s.bar}>
          <div className={s.flex}><span>{source}</span><b>{money(value)}</b></div>
          <div><i style={{width:(100*value/Math.max(1,totals.gross))+"%"}} /></div>
        </div>)}
        <Link href={store?"/dashboard/earn/payouts":"/dashboard/payments"}>{store?"View payouts":"View payments"} <ArrowUpRight size={16}/></Link>
      </section>
    </div>
    <p className={s.hint}>Based on order creation date, in UTC. {store?"Full refunds are excluded from sales. Check Stripe for partial refunds, disputes and exact settlements.":"Checkout started includes sessions still open or awaiting confirmation. Check Stripe for refunds, disputes and exact settlements."}</p>
    {totals.review>0 && <button className={s.review} onClick={()=>{reset();setFilter("Check delivery")}}>Check delivery of {totals.review} paid {totals.review===1?"order":"orders"} <ArrowUpRight size={18}/></button>}
    {toReview.length>0 && <button className={s.review} onClick={()=>{reset();setFilter("Review links")}}>Review {toReview.length} {toReview.length===1?"link":"links"} with no checkout after 48h · {money(reviewTotal)} <ArrowUpRight size={18}/></button>}
    <section className={s.list}>
      <div className={s.head}>
        <h2>Activity <span>{visible.length}</span></h2>
        <div className={s.actions}>
          <label className={s.find}><Search size={17}/><input aria-label="Find an order" placeholder="Search orders" value={search} onChange={e=>{setSearch(e.target.value);setLimit(25)}}/></label>
          <select aria-label="Filter status" value={filter} onChange={e=>{setFilter(e.target.value);setLimit(25)}}>
            <option value="All">All statuses</option>{toReview.length>0&&<option>Review links</option>}{statuses.map(st=><option key={st}>{st}</option>)}
          </select>
        </div>
      </div>
      {!visible.length && <div className={s.empty}><h2>{rows.length?"No matches":"Ready for your first payment"}</h2>
        {rows.length?<button onClick={()=>{setDays("all");reset()}}>Clear filters</button>:<Link href={actionUrl}>{store?"Manage products":"Create a link"} <ArrowUpRight size={16}/></Link>}</div>}
      {visible.slice(0,limit).map(r=>{
        const open=r.id===expanded
        return <div key={r.id} className={s.record}>
          <button className={s.row} type="button" aria-expanded={open} onClick={()=>{expand(open?"":r.id);setCopy("")}}>
            <span><b>{r.title}</b><small>{r.party||"No customer details"}</small></span>
            <span className={s.date}>{dateLabel.format(new Date(r.created))}<small>{r.source}</small></span>
            <span className={s.pill} data-tone={activity(r)}>{activity(r)}</span>
            <b className={s.amount}>{money(r.amount)}</b><ChevronDown size={16} style={{transform:open?"rotate(180deg)":"none"}}/>
          </button>
          {open && <div className={s.detail}>
            <p>{nextStep(r)}</p>
            <dl>
              <div><dt>Order reference</dt><dd>{r.id}</dd></div>
              <div><dt>Created · UTC</dt><dd>{dateLabel.format(new Date(r.created))}</dd></div>
              <div><dt>Platform fee on sale</dt><dd>{r.status==="PAID"?money(r.fee):"—"}</dd></div>
              <div><dt>Before processing</dt><dd>{r.status==="PAID"?money(r.amount-r.fee):"—"}</dd></div>
            </dl>
            <div className={s.actions}>
              {r.href&&<Link href={r.href}>View order <ArrowUpRight size={16}/></Link>}
              {!store && reviewLink(r,asOf) && <button type="button" onClick={async()=>{
                try {await navigator.clipboard.writeText("Hi, just checking whether you still need the payment link for "+r.title+" ("+money(r.amount)+"). If you’ve already paid, please let us know so we can check it.");setCopy("ok")} catch {setCopy("error")}
              }}>{copy==="ok"?<Check size={16}/>:<Copy size={16}/>}{copy==="ok"?"Draft copied":copy==="error"?"Copy unavailable":"Copy follow-up draft"}</button>}
            </div>
          </div>}
        </div>
      })}
      {limit<visible.length&&<button className={s.more} type="button" onClick={()=>setLimit(n=>n+25)}>Show more</button>}
    </section>
  </div>
}
