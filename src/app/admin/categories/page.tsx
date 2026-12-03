import { prisma } from "@/lib/prisma";
import { createCategoryAction, toggleCategoryActiveAction } from "../actions";

interface CategoryRow { id: string; name: string; nameBn: string | null; slug: string; isActive: boolean; _count: { products: number } }

const inputCls = "mt-1 w-full rounded-xl border border-[#e8dcc6] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#185632]";

export default async function AdminCategoriesPage() {
  let categories: CategoryRow[] = [];
  if (prisma) {
    try {
      categories = (await prisma.category.findMany({ include: { _count: { select: { products: true } } }, orderBy: { createdAt: "asc" } })) as unknown as CategoryRow[];
    } catch { categories = []; }
  }

  return (
    <div>
      <h1 className="text-2xl font-black text-[#0f2e1d]">Categories ({categories.length})</h1>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="h-fit overflow-hidden rounded-3xl border border-[#e8dcc6] bg-white">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-[#f5ecd7] text-xs uppercase tracking-wide text-neutral-500"><th className="px-4 py-3">Name</th><th className="px-4 py-3">Products</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id} className="border-b border-[#fbf6ea] last:border-0">
                  <td className="px-4 py-3 font-semibold">{c.name} <span className="font-normal text-neutral-400">{c.nameBn ?? ""}</span></td>
                  <td className="px-4 py-3">{c._count.products}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${c.isActive ? "bg-green-100 text-green-800" : "bg-neutral-200 text-neutral-600"}`}>{c.isActive ? "Active" : "Hidden"}</span></td>
                  <td className="px-4 py-3">
                    <form action={toggleCategoryActiveAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <button className="font-semibold text-neutral-500 hover:underline">{c.isActive ? "Hide" : "Show"}</button>
                    </form>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-neutral-500">No categories yet.</td></tr>}
            </tbody>
          </table>
        </div>

        <form action={createCategoryAction} className="h-fit space-y-3 rounded-3xl border border-[#e8dcc6] bg-white p-5">
          <h2 className="font-black text-[#0f2e1d]">Add Category</h2>
          <div><label className="text-sm font-semibold" htmlFor="name">Name *</label><input id="name" name="name" required className={inputCls} /></div>
          <div><label className="text-sm font-semibold" htmlFor="nameBn">Bengali name</label><input id="nameBn" name="nameBn" className={inputCls} /></div>
          <div><label className="text-sm font-semibold" htmlFor="slug">Slug</label><input id="slug" name="slug" placeholder="auto from name" className={inputCls} /></div>
          <div><label className="text-sm font-semibold" htmlFor="description">Description</label><textarea id="description" name="description" rows={2} className={inputCls} /></div>
          <div><label className="text-sm font-semibold" htmlFor="image">Image path</label><input id="image" name="image" placeholder="/products/honey.jpg" className={inputCls} /></div>
          <button className="w-full rounded-full bg-[#185632] py-2.5 font-bold text-white hover:bg-[#0f2e1d]">Add Category</button>
        </form>
      </div>
    </div>
  );
}
