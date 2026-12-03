import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductForm from "@/components/admin/ProductForm";
import type { AdminCategoryOption, AdminProductData } from "@/components/admin/ProductForm";

interface Props { params: Promise<{ id: string }> }

export default function EditProductPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="text-neutral-500">Loading product...</p>}>
      <EditContent params={params} />
    </Suspense>
  );
}

async function EditContent({ params }: Props) {
  const { id } = await params;
  if (!prisma) notFound();
  let product: AdminProductData | null = null;
  let categories: AdminCategoryOption[] = [];
  try {
    product = (await prisma.product.findUnique({ where: { id } })) as unknown as AdminProductData | null;
    categories = (await prisma.category.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true } })) as unknown as AdminCategoryOption[];
  } catch { product = null; }
  if (!product) notFound();
  return (
    <div>
      <h1 className="mb-5 text-2xl font-black text-[#0f2e1d]">Edit Product</h1>
      <ProductForm categories={categories} product={product} />
    </div>
  );
}
