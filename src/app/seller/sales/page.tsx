import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSeller } from "@/lib/admin";
import { formatBDT } from "@/data/products";

interface SaleRow {
  id: string; name: string; unit: string; price: number; quantity: number;
  order: { orderNumber: string; status: string; createdAt: Date; customerName: string; district: string };
}

export default async function SellerSalesPage() {
  await connection();
  const seller = await requireSeller();
  let sales: SaleRow[] = [];
  if (prisma) {
    try {
      sales = (await prisma.orderItem.findMany({
        where: { product: { sellerId: seller.id } },
        include: { order: true },
        orderBy: { order: { createdAt: "desc" } },
        take: 100,
      })) as unknown as SaleRow[];
    } catch { sales = []; }
  }
  const total = sales.reduce((sum, s) => sum + s.price * s.quantity, 0);

  return (
    <div>
      <h1 className="text-2xl font-black text-[#0f2e1d]">My Sales</h1>
      <p className="mt-1 text-sm text-neutral-500">Total sold value: <strong className="text-[#185632]">{formatBDT(total)}</strong> • Delivery & COD collection are handled by FARMORA.</p>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-[#e8dcc6] bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead><tr className="border-b border-[#f5ecd7] text-xs uppercase tracking-wide text-neutral-500"><th className="px-4 py-3">Order</th><th className="px-4 py-3">Product</th><th className="px-4 py-3">Qty</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Order Status</th><th className="px-4 py-3">Date</th></tr></thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s.id} className="border-b border-[#fbf6ea] last:border-0">
                <td className="px-4 py-3 font-bold text-[#185632]">{s.order.orderNumber}<p className="text-xs font-normal text-neutral-400">{s.order.customerName} • {s.order.district}</p></td>
                <td className="px-4 py-3">{s.name} <span className="text-neutral-400">({s.unit})</span></td>
                <td className="px-4 py-3">{s.quantity}</td>
                <td className="px-4 py-3 font-semibold">{formatBDT(s.price * s.quantity)}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-[#f0f7f2] px-2.5 py-0.5 text-xs font-bold text-[#185632]">{s.order.status}</span></td>
                <td className="px-4 py-3 text-neutral-500">{s.order.createdAt.toLocaleDateString("en-GB", { dateStyle: "medium" })}</td>
              </tr>
            ))}
            {sales.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-neutral-500">No sales yet. Add products and share your shop!</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
