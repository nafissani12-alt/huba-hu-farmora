import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatBDT } from "@/data/products";
import { updateOrderStatusAction } from "../actions";

interface OrderRow {
  id: string; orderNumber: string; customerName: string; phone: string; district: string;
  total: number; status: string; createdAt: Date;
  shipment: { provider: string; status: string } | null;
}

const STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

export default async function AdminOrdersPage() {
  let orders: OrderRow[] = [];
  if (prisma) {
    try {
      orders = (await prisma.order.findMany({ include: { shipment: true }, orderBy: { createdAt: "desc" } })) as unknown as OrderRow[];
    } catch { orders = []; }
  }

  return (
    <div>
      <h1 className="text-2xl font-black text-[#0f2e1d]">Orders ({orders.length})</h1>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-[#e8dcc6] bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead><tr className="border-b border-[#f5ecd7] text-xs uppercase tracking-wide text-neutral-500">
            <th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Courier</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Change</th>
          </tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-[#fbf6ea] last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${o.id}`} className="font-bold text-[#185632] hover:underline">{o.orderNumber}</Link>
                  <p className="text-xs text-neutral-400">{o.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
                </td>
                <td className="px-4 py-3">{o.customerName}<p className="text-xs text-neutral-400">{o.phone} • {o.district}</p></td>
                <td className="px-4 py-3 font-semibold">{formatBDT(o.total)}</td>
                <td className="px-4 py-3">{o.shipment ? `${o.shipment.provider === "PATHAO" ? "Pathao" : "RedX"} (${o.shipment.status})` : <span className="text-neutral-400">Not booked</span>}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-[#f0f7f2] px-2.5 py-0.5 text-xs font-bold text-[#185632]">{o.status}</span></td>
                <td className="px-4 py-3">
                  <form key={`${o.id}-${o.status}`} action={updateOrderStatusAction} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={o.id} />
                    <select name="status" defaultValue={o.status} className="rounded-lg border border-[#e8dcc6] px-2 py-1.5 text-xs font-semibold" aria-label={`Status for ${o.orderNumber}`}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button className="rounded-full bg-[#185632] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0f2e1d]">Save</button>
                  </form>
                </td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-neutral-500">No orders yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
