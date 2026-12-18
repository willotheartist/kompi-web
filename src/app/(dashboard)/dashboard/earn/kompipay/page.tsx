import { getActiveWorkspace, requireUser } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { PRODUCT_TYPES, type ProductTypeId } from "@/lib/store"
import { MoneyDesk } from "@/lib/kompipay/MoneyDesk"

export const dynamic = "force-dynamic"
export const metadata = { title: "KompiPay", robots: { index:false, follow:false } }

export default async function KompiPayPage() {
  const owner = await requireUser()
  const workspace = await getActiveWorkspace(owner.id)
  if (!workspace) return null
  const orders = await prisma.order.findMany({
    where: { workspaceId: workspace.id },
    orderBy: [{createdAt:"desc"},{id:"desc"}], take:2001,
    select:{id:true, amountCents:true, currency:true,feeCents:true,status:true,
      buyerName:true,buyerEmail:true,createdAt:true,paidAt:true,product:{select:{ title:true,type:true }}}
  })
  return <MoneyDesk store asOf={Date.now()} limited={orders.length>2000} rows={orders.slice(0,2000).map(o=>({
    id:o.id, title:o.product.title, party:o.buyerName || o.buyerEmail || "",
    source:PRODUCT_TYPES[o.product.type as ProductTypeId]?.label ?? "Store",
    amount:o.amountCents, fee:o.feeCents, currency:o.currency, status:o.status,
    created:o.createdAt.toISOString(), paid:o.paidAt?.toISOString()??null,
    href:"/dashboard/earn/orders?order="+encodeURIComponent(o.id)
  }))}/>
}
