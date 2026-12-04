import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, Truck, ShieldCheck } from "lucide-react";
import BuySection from "@/components/cart/BuySection";
import { getProductBySlug } from "@/lib/products";
import { formatBDT } from "@/data/products";

interface Props {
  params: Promise<{ slug: string }>;
}

export default function ProductDetailsPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><p className="text-neutral-500">Loading product...</p></div>}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}

async function ProductDetailsContent({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
  const out = product.stock === 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <nav className="text-sm text-neutral-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-[#185632]">Home</Link> /{" "}
        <Link href="/products" className="hover:text-[#185632]">Products</Link> /{" "}
        <Link href={`/products?category=${product.categorySlug}`} className="hover:text-[#185632]">{product.categoryName}</Link> /{" "}
        <span className="text-[#0f2e1d] font-medium">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="relative h-[420px] overflow-hidden rounded-[2rem] border border-[#e8dcc6] bg-[#fdf8ee]">
          <Image src={product.image} alt={product.name} fill className="object-cover" priority sizes="(max-width:1024px) 100vw, 50vw" />
          {discount > 0 && <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">-{discount}% OFF</span>}
        </div>

        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-[#d97706]">{product.categoryName} • {product.origin}</p>
          <p className="mt-1 text-sm text-neutral-500">Sold by: <strong className="text-[#185632]">{product.sellerName ?? "FARMORA"}</strong></p>
          <h1 className="mt-2 text-3xl font-black text-[#0f2e1d] sm:text-4xl">{product.name}</h1>
          <p className="mt-1 text-lg text-neutral-500">{product.nameBn} • {product.unit}</p>
          <div className="mt-3 flex items-center gap-1.5">
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            <span className="font-bold">{product.rating > 0 ? product.rating.toFixed(1) : "New"}</span>
            <span className="text-neutral-400">({product.reviews} reviews)</span>
            {product.isOrganic && <span className="ml-2 rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-800">Organic</span>}
          </div>
          <p className="mt-4 leading-7 text-neutral-600">{product.description}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-4xl font-black text-[#185632]">{formatBDT(product.price)}</span>
            {product.oldPrice && <span className="text-xl text-neutral-400 line-through">{formatBDT(product.oldPrice)}</span>}
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="rounded-full bg-[#84cc16] px-3 py-1 text-sm font-bold text-white">Save {formatBDT(product.oldPrice - product.price)}</span>
            )}
          </div>
          <p className={`mt-2 text-sm font-semibold ${out ? "text-red-600" : "text-green-700"}`}>
            {out ? "Out of stock" : `In stock (${product.stock} available)`}
          </p>

          <div className="mt-6 max-w-md"><BuySection product={product} /></div>

          <div className="mt-8 grid max-w-md grid-cols-2 gap-3 text-sm">
            <p className="flex items-center gap-2 rounded-xl bg-[#fdf8ee] p-3"><Truck className="h-5 w-5 text-[#185632]" /> Dhaka ৳60 / Outside ৳120</p>
            <p className="flex items-center gap-2 rounded-xl bg-[#fdf8ee] p-3"><ShieldCheck className="h-5 w-5 text-[#185632]" /> Cash on Delivery</p>
          </div>
        </div>
      </div>
    </div>
  );
}
