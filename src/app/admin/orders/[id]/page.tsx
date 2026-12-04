import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatBDT } from "@/data/products";
import { saveShipmentAction, updateOrderStatusAction } from "../../actions";

interface Props { params: Promise<{ id: string }> }

interface OrderDetail {
  id: string; orderNumber: string; customerName: string; phone: string; address: string; district: string;
  note: string | null; subtotal: number; deliveryCharge: number; total: number; status: string; paymentStatus: string; createdAt: Date;
  items: { id: string; name: string; unit: string; price: number; quantity: number }[];
  shipment: {
    provider: string; consignmentId: string | null; trackingUrl: string | null;
    parcelWeightKg: string | null; deliveryCharge: number | null; codAmount: number | null;
    status: string; settlementStatus: string;
  } | null;
}

const STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];
const SHIPMENT_STATUSES = ["PENDING", "BOOKED", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "RETURNED"];
const inputCls = "mt-1 w-full rounded-xl border border-[#e8dcc6] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#185632]";

export default function AdminOrderDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="text-neutral-500">Loading order...</p>}>
      <DetailContent params={params} />
    </Suspense>
  );
}

async function DetailContent({ params }: Props) {
  const { id } = await params;
  if (!prisma) notFound();
  let order: OrderDetail | null = null;
  try {
    const raw = (await prisma.order.findUnique({ where: { id }, include: { items: true, shipment: true } })) as unknown as (Omit<OrderDetail, "shipment"> & { shipment: (Omit<NonNullable<OrderDetail["shipment"]>, "parcelWeightKg"> & { parcelWeightKg: unknown }) | null }) | null;
    if (raw) {
      order = {
        ...raw,
        shipment: raw.shipment
          ? { ...raw.shipment, parcelWeightKg: raw.shipment.parcelWeightKg === null ? null : String(raw.shipment.parcelWeightKg) }
          : null,
      };
    }
  } catch { order = null; }
  if (!order) notFound();

  return (
    <div>
      <Link href="/admin/orders" className="text-sm font-semibold text-[#185632]">← All Orders</Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black text-[#0f2e1d]">{order.orderNumber}</h1>
        <Link href={`/print/orders/${order.id}`} target="_blank" className="rounded-full border-2 border-[#185632] px-4 py-2 text-sm font-bold text-[#185632] hover:bg-[#185632] hover:text-white">🖨 Delivery Slip / PDF</Link>
        <form action={updateOrderStatusAction} className="flex items-center gap-2">
          <input type="hidden" name="id" value={order.id} />
          <select name="status" defaultValue={order.status} className="rounded-lg border border-[#e8dcc6] bg-white px-2.5 py-2 text-sm font-semibold" aria-label="Order status">
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <button className="rounded-full bg-[#185632] px-4 py-2 text-sm font-bold text-white hover:bg-[#0f2e1d]">Update Status</button>
        </form>
      </div>
      <p className="mt-1 text-sm text-neutral-500">{order.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} • Payment: COD ({order.paymentStatus})</p>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <section className="h-fit rounded-3xl border border-[#e8dcc6] bg-white p-5">
          <h2 className="font-black text-[#0f2e1d]">Customer & Items</h2>
          <p className="mt-3 text-sm leading-6"><strong>{order.customerName}</strong><br />{order.phone}<br />{order.address}, {order.district}{order.note && <><br />Note: {order.note}</>}</p>
          <ul className="mt-4 space-y-1.5 border-t border-[#f5ecd7] pt-3 text-sm">
            {order.items.map((i) => <li key={i.id} className="flex justify-between"><span>{i.name} ({i.unit}) × {i.quantity}</span><span className="font-semibold">{formatBDT(i.price * i.quantity)}</span></li>)}
          </ul>
          <div className="mt-3 space-y-1 border-t border-[#f5ecd7] pt-3 text-sm">
            <p className="flex justify-between"><span className="text-neutral-500">Subtotal</span><span>{formatBDT(order.subtotal)}</span></p>
            <p className="flex justify-between"><span className="text-neutral-500">Delivery</span><span>{formatBDT(order.deliveryCharge)}</span></p>
            <p className="flex justify-between font-black"><span>Total (COD)</span><span className="text-[#185632]">{formatBDT(order.total)}</span></p>
          </div>
        </section>

        <form action={saveShipmentAction} className="h-fit space-y-3 rounded-3xl border border-[#e8dcc6] bg-white p-5">
          <h2 className="font-black text-[#0f2e1d]">Courier Booking (Manual)</h2>
          <input type="hidden" name="orderId" value={order.id} />
          <div>
            <label className="text-sm font-semibold" htmlFor="provider">Courier</label>
            <select id="provider" name="provider" defaultValue={order.shipment?.provider ?? "PATHAO"} className={inputCls}>
              <option value="PATHAO">Pathao</option>
              <option value="REDX">RedX</option>
            </select>
          </div>
          <div><label className="text-sm font-semibold" htmlFor="consignmentId">Consignment ID</label><input id="consignmentId" name="consignmentId" defaultValue={order.shipment?.consignmentId ?? ""} placeholder="From Pathao/RedX panel" className={inputCls} /></div>
          <div><label className="text-sm font-semibold" htmlFor="trackingUrl">Tracking URL</label><input id="trackingUrl" name="trackingUrl" defaultValue={order.shipment?.trackingUrl ?? ""} placeholder="https://..." className={inputCls} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="text-sm font-semibold" htmlFor="parcelWeightKg">Weight (kg)</label><input id="parcelWeightKg" name="parcelWeightKg" type="number" step="0.01" min="0" defaultValue={order.shipment?.parcelWeightKg ?? ""} className={inputCls} /></div>
            <div><label className="text-sm font-semibold" htmlFor="deliveryCharge">Courier charge (৳)</label><input id="deliveryCharge" name="deliveryCharge" type="number" min="0" defaultValue={order.shipment?.deliveryCharge ?? ""} className={inputCls} /></div>
            <div><label className="text-sm font-semibold" htmlFor="codAmount">COD amount (৳)</label><input id="codAmount" name="codAmount" type="number" min="0" defaultValue={order.shipment?.codAmount ?? order.total} className={inputCls} /></div>
          </div>
          <div>
            <label className="text-sm font-semibold" htmlFor="status">Shipment status</label>
            <select id="status" name="status" defaultValue={order.shipment?.status ?? "BOOKED"} className={inputCls}>
              {SHIPMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="settled" defaultChecked={order.shipment?.settlementStatus === "SETTLED"} className="h-4 w-4 accent-[#185632]" /> COD settled by courier</label>
          <button className="w-full rounded-full bg-[#185632] py-2.5 font-bold text-white hover:bg-[#0f2e1d]">Save Shipment</button>
          <p className="text-xs leading-5 text-neutral-400">Book the parcel in the Pathao/RedX merchant panel first, then save the consignment ID here. Saving with Booked/Picked Up/In Transit moves the order to SHIPPED; Delivered marks it DELIVERED + PAID.</p>
        </form>
      </div>
    </div>
  );
}
