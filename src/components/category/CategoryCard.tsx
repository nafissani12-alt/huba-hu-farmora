import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types";

export default function CategoryCard({ category }: { category: Category }) {
  return (
    <Link href={`/#products`} className="group overflow-hidden rounded-2xl border border-[#e8dcc6] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#185632]">
      <div className="relative h-36 sm:h-44 overflow-hidden">
        <Image src={category.image} alt={category.name} fill className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width:768px) 50vw, 25vw" />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold">{category.icon} {category.productCount} items</span>
      </div>
      <div className="p-4"><h3 className="font-bold text-[#0f2e1d]">{category.name}</h3><p className="text-sm text-neutral-500">{category.nameBn}</p><p className="mt-2 line-clamp-2 text-sm text-neutral-600">{category.description}</p><span className="mt-3 inline-block text-sm font-semibold text-[#185632]">Shop now →</span></div>
    </Link>
  );
}
