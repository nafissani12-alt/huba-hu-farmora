import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatBDT } from "@/data/products";
import { logoutAction } from "@/app/(auth)/actions";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Pending — waiting for confirmation",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped — on the way",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-10"><p className="text-neutral-500">Loading your orders...</p></div>}>
      <OrdersContent />
    </Suspense>
  );
}

async function OrdersContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let orders: {
    id: string;
    orderNumber: string;
    status: string;
    total: number;
    createdAt: Date;
    items: { id: string; name: string; unit: string; quantity: number; price: number }[];
    shipment: { provider: string; consignmentId: string | null; trackingUrl: string | null; status: string } | null;
  }[] = [];

  if (prisma) {
    try {
      orders = (await prisma.order.findMany({
        where: { userId: user.id },
        include: { items: true, shipment: true },
        orderBy: { createdAt: "desc" },
      })) as unknown as typeof orders;
    } catch {
      orders = [];
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black text-[#0f2e1d]">My Orders</h1>
          <p className="mt-1 text-sm text-neutral-500">{user.name ? `${user.name} • ` : ""}{user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          {(user.role === "ADMIN" || user.role === "SUPER_ADMIN") && (
            <Link href="/admin" className="rounded-full bg-[#0f2e1d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#185632]">Admin Panel</Link>
          )}
          {user.role === "SELLER" && (
            <Link href="/seller" className="rounded-full bg-[#185632] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0f2e1d]">Seller Panel</Link>
          )}
          <form action={logoutAction}>
            <button className="rounded-full border border-[#e8dcc6] bg-white px-5 py-2.5 text-sm font-semibold hover:bg-[#fdf8ee]">Logout</button>
          </form>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[#e8dcc6] bg-white p-10 text-center">
          <p className="font-bold text-[#0f2e1d]">You have no orders yet</p>
          <p className="mt-1 text-sm text-neutral-500">Your order history and tracking will appear here.</p>
          <Link href="/products" className="mt-5 inline-block rounded-full bg-[#185632] px-6 py-3 font-bold text-white">Start Shopping</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="rounded-3xl border border-[#e8dcc6] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-black text-[#0f2e1d]">{order.orderNumber}</h2>
                <span className="rounded-full bg-[#f0f7f2] px-3 py-1 text-xs font-bold text-[#185632]">{STATUS_LABEL[order.status] ?? order.status}</span>
              </div>
              <p className="mt-1 text-sm text-neutral-500">{order.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
              <ul className="mt-3 space-y-1 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between"><span>{item.name} ({item.unit}) × {item.quantity}</span><span className="font-semibold">{formatBDT(item.price * item.quantity)}</span></li>
                ))}
              </ul>
              <p className="mt-3 flex justify-between border-t border-[#f5ecd7] pt-3 font-black"><span>Total (COD)</span><span className="text-[#185632]">{formatBDT(order.total)}</span></p>
              {order.shipment && (
                <p className="mt-3 rounded-xl bg-[#fdf8ee] px-4 py-2.5 text-sm">
                  Courier: <strong>{order.shipment.provider === "PATHAO" ? "Pathao" : "RedX"}</strong>
                  {order.shipment.consignmentId && <> • Consignment: {order.shipment.consignmentId}</>}
                  {order.shipment.trackingUrl && <> • <a href={order.shipment.trackingUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#185632] underline">Track parcel</a></>}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
