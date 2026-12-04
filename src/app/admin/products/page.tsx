import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatBDT } from "@/data/products";
import { toggleProductActiveAction } from "../actions";

interface ProductRow {
  id: string; name: string; price: number; costPrice: number | null; stock: number; isActive: boolean; isFeatured: boolean;
  category: { name: string };
  seller: { name: string | null; email: string } | null;
}

export default async function AdminProductsPage() {
  let products: ProductRow[] = [];
  if (prisma) {
    try {
      products = (await prisma.product.findMany({ include: { category: true, seller: { select: { name: true, email: true } } }, orderBy: { createdAt: "asc" } })) as unknown as ProductRow[];
    } catch { products = []; }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-[#0f2e1d]">Products ({products.length})</h1>
        <Link href="/admin/products/new" className="rounded-full bg-[#185632] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0f2e1d]">+ Add Product</Link>
      </div>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-[#e8dcc6] bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead><tr className="border-b border-[#f5ecd7] text-xs uppercase tracking-wide text-neutral-500">
            <th className="px-4 py-3">Product</th><th className="px-4 py-3">Seller</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Buy Price</th><th className="px-4 py-3">Sell Price</th><th className="px-4 py-3">Margin</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th>
          </tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-[#fbf6ea] last:border-0">
                <td className="px-4 py-3 font-semibold">{p.name}{p.isFeatured && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">Featured</span>}</td>
                <td className="px-4 py-3">{p.seller ? <span className="rounded-full bg-[#fdf8ee] px-2.5 py-0.5 text-xs font-bold text-[#8a6d1d]">{p.seller.name ?? p.seller.email}</span> : <span className="rounded-full bg-[#f0f7f2] px-2.5 py-0.5 text-xs font-bold text-[#185632]">FARMORA</span>}</td>
                <td className="px-4 py-3 text-neutral-500">{p.category.name}</td>
                <td className="px-4 py-3">{p.costPrice !== null ? formatBDT(p.costPrice) : <span className="text-neutral-400">—</span>}</td>
                <td className="px-4 py-3 font-semibold">{formatBDT(p.price)}</td>
                <td className="px-4 py-3">{p.costPrice !== null ? <span className="font-semibold text-[#185632]">{formatBDT(p.price - p.costPrice)} <span className="text-xs text-neutral-400">({p.price > 0 ? Math.round(((p.price - p.costPrice) / p.price) * 100) : 0}%)</span></span> : <span className="text-neutral-400">—</span>}</td>
                <td className="px-4 py-3">{p.stock}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.isActive ? "bg-green-100 text-green-800" : "bg-neutral-200 text-neutral-600"}`}>{p.isActive ? "Active" : "Hidden"}</span></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Link href={`/admin/products/${p.id}/edit`} className="font-semibold text-[#185632] hover:underline">Edit</Link>
                    <form action={toggleProductActiveAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <button className="font-semibold text-neutral-500 hover:underline">{p.isActive ? "Hide" : "Show"}</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && <tr><td colSpan={9} className="px-4 py-8 text-center text-neutral-500">No products found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
