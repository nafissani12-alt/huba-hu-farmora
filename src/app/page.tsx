import Hero from "@/components/home/Hero";
import CategoryCard from "@/components/category/CategoryCard";
import ProductCard from "@/components/product/ProductCard";
import { getCategories, getProducts } from "@/lib/products";
import { ShieldCheck, Truck, Leaf, HandCoins, Star } from "lucide-react";
import Link from "next/link";

const features = [
  { icon: ShieldCheck, title: "100% Pure & Lab Tested", desc: "Every batch checked. No adulteration, no artificial colour." },
  { icon: Leaf, title: "Direct From Farmers", desc: "Sourced from Pabna, Jashore, Dinajpur, Sundarbans & more." },
  { icon: Truck, title: "64 District Delivery", desc: "Via Pathao & RedX. 24h in Dhaka, 48-72h nationwide." },
  { icon: HandCoins, title: "Cash on Delivery", desc: "Pay only when you receive your order at your door." },
];

export default async function HomePage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  const featured = products.filter((p) => p.isFeatured);
  return (
    <>
      <Hero />

      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-[#e8dcc6] bg-white p-5">
              <f.icon className="h-8 w-8 text-[#185632]" />
              <h3 className="mt-3 font-bold text-[#0f2e1d]">{f.title}</h3>
              <p className="mt-1 text-sm leading-6 text-neutral-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl scroll-mt-32 px-4 pb-14">
        <div className="mb-6 flex items-end justify-between">
          <div><p className="text-sm font-bold tracking-widest text-[#d97706]">SHOP BY CATEGORY</p><h2 className="mt-1 text-3xl font-black text-[#0f2e1d]">Our Categories</h2></div>
          <Link href="/#categories" className="hidden sm:block text-sm font-semibold text-[#185632]">View all →</Link>
        </div>
        {categories.length === 0 ? <p className="rounded-xl bg-white p-8 text-center text-neutral-500">No categories yet.</p> : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{categories.map((c) => <CategoryCard key={c.id} category={c} />)}</div>
        )}
      </section>

      <section id="products" className="bg-[#fdf8ee] py-14 scroll-mt-24">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-6 flex items-end justify-between">
            <div><p className="text-sm font-bold tracking-widest text-[#d97706]">FEATURED PRODUCTS</p><h2 className="mt-1 text-3xl font-black text-[#0f2e1d]">Bestsellers Loved in Bangladesh</h2></div>
          </div>
          {featured.length === 0 ? <p className="rounded-xl bg-white p-8 text-center">No featured products.</p> : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{featured.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          )}
          <h3 className="mt-12 mb-5 text-2xl font-black text-[#0f2e1d]">All Products</h3>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-4 py-16 scroll-mt-32">
        <div className="rounded-[2rem] bg-[#0f2e1d] px-6 py-12 text-center text-white sm:px-12">
          <div className="flex justify-center gap-1">{[1,2,3,4,5].map(i => <Star key={i} className="h-6 w-6 fill-amber-400 text-amber-400" />)}</div>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-black">Trusted by 2,500+ families across Bangladesh</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/70">“The mustard oil smells exactly like my childhood in Pabna. And the Sundarbans honey is truly raw.” — Rahim U., Dhaka</p>
          <p className="mt-6 text-sm font-semibold text-amber-400">FARMORA • FRESHNESS YOU CAN TRUST • COD AVAILABLE</p>
        </div>
      </section>
    </>
  );
}
