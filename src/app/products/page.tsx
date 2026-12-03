import { Suspense } from "react";
import ProductCard from "@/components/product/ProductCard";
import { getCategories, getProducts } from "@/lib/products";
import Link from "next/link";

interface Props {
  searchParams: Promise<{ q?: string; category?: string }>;
}

export default function ProductsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><p className="text-neutral-500">Loading products...</p></div>}>
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ProductsContent({ searchParams }: Props) {
  const { q, category } = await searchParams;
  const [all, categories] = await Promise.all([getProducts(), getCategories()]);

  const query = (q ?? "").toLowerCase();
  const filtered = all.filter((p) => {
    const matchesQuery =
      query === "" ||
      p.name.toLowerCase().includes(query) ||
      p.nameBn.includes(q ?? "") ||
      p.categoryName.toLowerCase().includes(query);
    const matchesCategory = !category || p.categorySlug === category;
    return matchesQuery && matchesCategory;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-black text-[#0f2e1d]">All Products</h1>
      <p className="mt-1 text-neutral-600">Pure farm products, delivered with Cash on Delivery.</p>

      <form className="mt-6" method="get" role="search">
        <label className="sr-only" htmlFor="q">Search products</label>
        <input
          id="q"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search mustard oil, honey, rice..."
          className="w-full max-w-md rounded-full border border-[#e8dcc6] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#185632] focus:ring-2 focus:ring-[#185632]/20"
        />
        {category && <input type="hidden" name="category" value={category} />}
      </form>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/products" className={`rounded-full px-4 py-1.5 text-sm font-semibold ${!category ? "bg-[#185632] text-white" : "bg-white border border-[#e8dcc6]"}`}>All</Link>
        {categories.map((c) => (
          <Link key={c.id} href={`/products?category=${c.slug}`} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${category === c.slug ? "bg-[#185632] text-white" : "bg-white border border-[#e8dcc6]"}`}>{c.name}</Link>
        ))}
      </div>

      <p className="mt-6 text-sm text-neutral-500">Showing {filtered.length} product{filtered.length === 1 ? "" : "s"}</p>
      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl bg-white p-10 text-center">
          <p className="font-bold text-[#0f2e1d]">No products found</p>
          <p className="mt-1 text-sm text-neutral-500">Try a different search or category.</p>
          <Link href="/products" className="mt-4 inline-block rounded-full bg-[#185632] px-5 py-2 text-sm font-semibold text-white">View all products</Link>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
