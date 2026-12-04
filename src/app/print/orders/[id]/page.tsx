import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { formatBDT } from "@/data/products";
import PrintButton from "@/components/print/PrintButton";

interface Props { params: Promise<{ id: string }> }

interface SlipOrder {
  id: string; orderNumber: string; customerName: string; phone: string; address: string; district: string;
  note: string | null; subtotal: number; deliveryCharge: number; total: number; status: string; createdAt: Date;
  items: { id: string; name: string; unit: string; price: number; quantity: number }[];
  shipment: { provider: string; consignmentId: string | null; codAmount: number | null } | null;
}

export default function DeliverySlipPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-8 text-neutral-500">Loading delivery slip...</p>}>
      <SlipContent params={params} />
    </Suspense>
  );
}

async function SlipContent({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  if (!prisma) notFound();
  let order: SlipOrder | null = null;
  try {
    order = (await prisma.order.findUnique({
      where: { id },
      include: { items: true, shipment: true },
    })) as unknown as SlipOrder | null;
  } catch { order = null; }
  if (!order) notFound();

  const codCollect = order.shipment?.codAmount ?? order.total;
  const dateStr = order.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      {/* Hide the storefront header/footer when printing so only the slip prints */}
      <style>{`@media print { header, footer { display: none !important; } body { background: #fff !important; } }`}</style>

      <div className="mb-5 flex items-center justify-between print:hidden">
        <p className="text-sm text-neutral-500">Delivery slip — print it or save as PDF and attach it to the parcel.</p>
        <PrintButton />
      </div>

      <section className="rounded-2xl border-2 border-[#0f2e1d] bg-white p-6 text-[#0f2e1d]">
        <div className="flex items-start justify-between border-b-2 border-[#0f2e1d] pb-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight">FARMORA</h1>
            <p className="text-xs font-bold tracking-widest">FRESHNESS YOU CAN TRUST</p>
            <p className="mt-1 text-xs text-neutral-500">Hotline: 01540-405376 • hello@farmora.com.bd</p>
          </div>
          <div className="text-right">
            <p className="rounded-lg bg-[#0f2e1d] px-3 py-1.5 text-sm font-black text-white">DELIVERY SLIP</p>
            <p className="mt-2 text-sm font-bold">{order.orderNumber}</p>
            <p className="text-xs text-neutral-500">{dateStr}</p>
          </div>
        </div>

        <div className="mt-5">
          <p className="text-xs font-bold tracking-widest text-neutral-500">DELIVER TO</p>
          <p className="mt-1 text-2xl font-black">{order.customerName}</p>
          <p className="text-xl font-bold">📞 {order.phone}</p>
          <p className="mt-1 text-base leading-6">{order.address}, <strong>{order.district}</strong></p>
          {order.note && <p className="mt-1 text-sm text-neutral-600">Note: {order.note}</p>}
        </div>

        <table className="mt-5 w-full border-t border-[#e8dcc6] text-sm">
          <thead>
            <tr className="text-left text-xs tracking-widest text-neutral-500">
              <th className="py-2">ITEM</th>
              <th className="py-2 text-center">QTY</th>
              <th className="py-2 text-right">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((i) => (
              <tr key={i.id} className="border-t border-[#f5ecd7]">
                <td className="py-2">{i.name} ({i.unit})</td>
                <td className="py-2 text-center">{i.quantity}</td>
                <td className="py-2 text-right font-semibold">{formatBDT(i.price * i.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-3 space-y-1 border-t border-[#e8dcc6] pt-3 text-sm">
          <p className="flex justify-between"><span className="text-neutral-500">Subtotal</span><span>{formatBDT(order.subtotal)}</span></p>
          <p className="flex justify-between"><span className="text-neutral-500">Delivery charge</span><span>{formatBDT(order.deliveryCharge)}</span></p>
          <p className="flex justify-between font-bold"><span>Order total</span><span>{formatBDT(order.total)}</span></p>
        </div>

        <div className="mt-5 rounded-xl bg-[#fdf8ee] px-4 py-3 text-center">
          <p className="text-xs font-bold tracking-widest text-neutral-500">CASH ON DELIVERY — PLEASE COLLECT</p>
          <p className="text-3xl font-black text-[#185632]">{formatBDT(codCollect)}</p>
        </div>

        {order.shipment && (
          <p className="mt-4 text-center text-sm">
            Courier: <strong>{order.shipment.provider === "PATHAO" ? "Pathao" : "RedX"}</strong>
            {order.shipment.consignmentId && <> • Consignment ID: <strong>{order.shipment.consignmentId}</strong></>}
          </p>
        )}

        <p className="mt-5 border-t border-[#e8dcc6] pt-3 text-center text-xs text-neutral-500">
          FARMORA • House 20, Niribili Gate, Mohammadia Housing Main Road, Dhaka 1207 • Thank you for your order!
        </p>
      </section>
    </main>
  );
}
