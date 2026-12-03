import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSeller } from "@/lib/admin";
import ProductForm from "@/components/admin/ProductForm";
import type { AdminCategoryOption, AdminProductData } from "@/components/admin/ProductForm";
import { createSellerProductAction, updateSellerProductAction } from "../../../actions";

interface Props { params: Promise<{ id: string }> }

export default function SellerEditProductPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="text-neutral-500">Loading product...</p>}>
      <EditContent params={params} />
    </Suspense>
  );
}

async function EditContent({ params }: Props) {
  await connection();
  const seller = await requireSeller();
  const { id } = await params;
  if (!prisma) notFound();
  let product: (AdminProductData & { sellerId: string | null }) | null = null;
  let categories: AdminCategoryOption[] = [];
  try {
    product = (await prisma.product.findUnique({ where: { id } })) as unknown as (AdminProductData & { sellerId: string | null }) | null;
    categories = (await prisma.category.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true } })) as unknown as AdminCategoryOption[];
  } catch { product = null; }
  if (!product || product.sellerId !== seller.id) notFound();
  return (
    <div>
      <h1 className="mb-5 text-2xl font-black text-[#0f2e1d]">Edit My Product</h1>
      <ProductForm categories={categories} product={product} createAction={createSellerProductAction} updateAction={updateSellerProductAction} />
    </div>
  );
}
