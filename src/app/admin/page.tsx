import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatBDT } from "@/data/products";

interface OrderRow { id: string; orderNumber: string; customerName: string; total: number; status: string; createdAt: Date }
interface LowStockRow { id: string; name: string; stock: number; unit: string }

export default async function AdminDashboardPage() {
  let stats = { orders: 0, revenue: 0, products: 0, customers: 0, pending: 0 };
  let recent: OrderRow[] = [];
  let lowStock: LowStockRow[] = [];

  if (prisma) {
    try {
      const [ordersCount, revenueAgg, productsCount, customersCount, pendingCount, recentRows, lowRows] = await Promise.all([
        prisma.order.count(),
        prisma.order.aggregate({ _sum: { total: true }, where: { status: { not: "CANCELLED" } } }),
        prisma.product.count({ where: { isActive: true } }),
        prisma.user.count({ where: { role: "CUSTOMER" } }),
        prisma.order.count({ where: { status: "PENDING" } }),
        prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
        prisma.product.findMany({ where: { stock: { lt: 50 }, isActive: true }, orderBy: { stock: "asc" }, take: 6 }),
      ]);
      stats = {
        orders: ordersCount,
        revenue: (revenueAgg as unknown as { _sum: { total: number | null } })._sum.total ?? 0,
        products: productsCount,
        customers: customersCount,
        pending: pendingCount,
      };
      recent = recentRows as unknown as OrderRow[];
      lowStock = lowRows as unknown as LowStockRow[];
    } catch {
      // dashboard shows zeros if DB is unreachable
    }
  }

  const cards = [
    { label: "Total Orders", value: String(stats.orders) },
    { label: "Revenue (excl. cancelled)", value: formatBDT(stats.revenue) },
    { label: "Pending Orders", value: String(stats.pending) },
    { label: "Active Products", value: String(stats.products) },
    { label: "Customers", value: String(stats.customers) },
  ];

  return (
    <div>
      <h1 className="text-2xl font-black text-[#0f2e1d]">Dashboard</h1>
      <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-[#e8dcc6] bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{c.label}</p>
            <p className="mt-1.5 text-2xl font-black text-[#185632]">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-[#e8dcc6] bg-white p-5">
          <div className="flex items-center justify-between"><h2 className="font-black text-[#0f2e1d]">Recent Orders</h2><Link href="/admin/orders" className="text-sm font-semibold text-[#185632]">View all →</Link></div>
          {recent.length === 0 ? <p className="mt-3 text-sm text-neutral-500">No orders yet.</p> : (
            <ul className="mt-3 divide-y divide-[#f5ecd7]">
              {recent.map((o) => (
                <li key={o.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span><Link href={`/admin/orders/${o.id}`} className="font-bold text-[#185632] hover:underline">{o.orderNumber}</Link> <span className="text-neutral-500">• {o.customerName}</span></span>
                  <span className="font-semibold">{formatBDT(o.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl border border-[#e8dcc6] bg-white p-5">
          <h2 className="font-black text-[#0f2e1d]">Low Stock Alert (&lt; 50)</h2>
          {lowStock.length === 0 ? <p className="mt-3 text-sm text-neutral-500">All products have healthy stock.</p> : (
            <ul className="mt-3 divide-y divide-[#f5ecd7]">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="font-medium">{p.name} <span className="text-neutral-400">({p.unit})</span></span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.stock === 0 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"}`}>{p.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
