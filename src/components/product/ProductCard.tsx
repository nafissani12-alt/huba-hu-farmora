import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import AddToCartButton from "@/components/cart/AddToCartButton";
import type { Product } from "@/types";
import { formatBDT } from "@/data/products";

export default function ProductCard({ product }: { product: Product }) {
  const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
  const out = product.stock === 0;
  const low = product.stock > 0 && product.stock < 50;
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#e8dcc6] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-52 overflow-hidden bg-[#fdf8ee]">
        <Image src={product.image} alt={product.name} fill className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width:768px) 50vw, 25vw" />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">{product.badge && <span className="rounded-full bg-[#185632] px-2.5 py-1 text-[11px] font-bold text-white">{product.badge}</span>}{discount > 0 && <span className="rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white">-{discount}% OFF</span>}</div>
        <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold ${out ? "bg-red-100 text-red-700" : low ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"}`}>{out ? "Out of stock" : low ? "Low stock" : "In stock"}</span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#d97706]">{product.categoryName} • {product.origin}</p>
        <h3 className="mt-1 font-bold leading-snug text-[#0f2e1d]"><Link href={`/products/${product.slug}`} className="hover:text-[#185632] hover:underline">{product.name}</Link></h3>
        <p className="text-sm text-neutral-500">{product.nameBn} • {product.unit}</p>
        <div className="mt-2 flex items-center gap-1 text-sm"><Star className="h-4 w-4 fill-amber-400 text-amber-400" /><span className="font-semibold">{product.rating > 0 ? product.rating.toFixed(1) : "New"}</span><span className="text-neutral-400">({product.reviews} reviews)</span></div>
        <p className="mt-2 line-clamp-2 text-sm text-neutral-600">{product.description}</p>
        <div className="mt-auto pt-4"><div className="flex items-baseline gap-2"><span className="text-xl font-black text-[#185632]">{formatBDT(product.price)}</span>{product.oldPrice && <span className="text-sm text-neutral-400 line-through">{formatBDT(product.oldPrice)}</span>}</div>
        <div className="mt-3"><AddToCartButton product={product} /></div></div>
      </div>
    </article>
  );
}
