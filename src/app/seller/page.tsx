import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSeller } from "@/lib/admin";
import { formatBDT } from "@/data/products";

interface SaleRow { price: number; quantity: number }

export default async function SellerDashboardPage() {
  await connection();
  const seller = await requireSeller();
  let productCount = 0;
  let activeCount = 0;
  let unitsSold = 0;
  let revenue = 0;

  if (prisma) {
    try {
      const [total, active, sales] = await Promise.all([
        prisma.product.count({ where: { sellerId: seller.id } }),
        prisma.product.count({ where: { sellerId: seller.id, isActive: true } }),
        prisma.orderItem.findMany({ where: { product: { sellerId: seller.id }, order: { status: { not: "CANCELLED" } } }, select: { price: true, quantity: true } }),
      ]);
      productCount = total;
      activeCount = active;
      const rows = sales as unknown as SaleRow[];
      unitsSold = rows.reduce((sum, r) => sum + r.quantity, 0);
      revenue = rows.reduce((sum, r) => sum + r.price * r.quantity, 0);
    } catch {
      // zeros on DB error
    }
  }

  const cards = [
    { label: "My Products", value: String(productCount) },
    { label: "Active in Store", value: String(activeCount) },
    { label: "Units Sold", value: String(unitsSold) },
    { label: "My Sales Revenue", value: formatBDT(revenue) },
  ];

  return (
    <div>
      <h1 className="text-2xl font-black text-[#0f2e1d]">Seller Dashboard</h1>
      <p className="mt-1 text-sm text-neutral-500">Welcome, {seller.name ?? seller.email}. Delivery & COD are handled by FARMORA — you manage your products and track your sales.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-[#e8dcc6] bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{c.label}</p>
            <p className="mt-1.5 text-2xl font-black text-[#185632]">{c.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/seller/products/new" className="rounded-full bg-[#185632] px-6 py-3 font-bold text-white hover:bg-[#0f2e1d]">+ Add New Product</Link>
        <Link href="/seller/sales" className="rounded-full border border-[#e8dcc6] bg-white px-6 py-3 font-semibold hover:bg-[#fdf8ee]">View My Sales</Link>
      </div>
    </div>
  );
}
