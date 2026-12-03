import { prisma } from "@/lib/prisma";
import ProductForm from "@/components/admin/ProductForm";
import type { AdminCategoryOption } from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  let categories: AdminCategoryOption[] = [];
  if (prisma) {
    try {
      categories = (await prisma.category.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true } })) as unknown as AdminCategoryOption[];
    } catch { categories = []; }
  }
  return (
    <div>
      <h1 className="mb-5 text-2xl font-black text-[#0f2e1d]">Add New Product</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
