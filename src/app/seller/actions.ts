"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSeller } from "@/lib/admin";

function slugify(text: string): string {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function str(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function num(formData: FormData, key: string): number {
  const value = Number.parseInt(str(formData, key), 10);
  return Number.isFinite(value) ? value : 0;
}

async function getOwnedProduct(productId: string, sellerId: string): Promise<boolean> {
  if (!prisma) return false;
  const row = (await prisma.product.findUnique({ where: { id: productId }, select: { sellerId: true } })) as unknown as { sellerId: string | null } | null;
  return row !== null && row.sellerId === sellerId;
}

export async function createSellerProductAction(formData: FormData): Promise<void> {
  const seller = await requireSeller();
  if (!prisma) throw new Error("Database unavailable");
  const name = str(formData, "name");
  if (name.length < 2) throw new Error("Product name is required");
  await prisma.product.create({
    data: {
      name,
      nameBn: str(formData, "nameBn") || null,
      slug: slugify(str(formData, "slug") || name),
      description: str(formData, "description"),
      price: num(formData, "price"),
      costPrice: num(formData, "costPrice") || null,
      oldPrice: num(formData, "oldPrice") || null,
      unit: str(formData, "unit") || "1 piece",
      image: str(formData, "image") || "/products/spices.jpg",
      stock: num(formData, "stock"),
      categoryId: str(formData, "categoryId"),
      sellerId: seller.id,
      isFeatured: false,
      isOrganic: formData.get("isOrganic") === "on",
      badge: str(formData, "badge") || null,
      origin: str(formData, "origin") || null,
    },
  });
  revalidatePath("/seller/products");
  revalidatePath("/products");
  revalidatePath("/");
  redirect("/seller/products");
}

export async function updateSellerProductAction(formData: FormData): Promise<void> {
  const seller = await requireSeller();
  if (!prisma) throw new Error("Database unavailable");
  const id = str(formData, "id");
  if (!id || !(await getOwnedProduct(id, seller.id))) throw new Error("You can only edit your own products");
  const name = str(formData, "name");
  if (name.length < 2) throw new Error("Product name is required");
  await prisma.product.update({
    where: { id },
    data: {
      name,
      nameBn: str(formData, "nameBn") || null,
      slug: slugify(str(formData, "slug") || name),
      description: str(formData, "description"),
      price: num(formData, "price"),
      costPrice: num(formData, "costPrice") || null,
      oldPrice: num(formData, "oldPrice") || null,
      unit: str(formData, "unit") || "1 piece",
      image: str(formData, "image"),
      stock: num(formData, "stock"),
      categoryId: str(formData, "categoryId"),
      isOrganic: formData.get("isOrganic") === "on",
      isActive: formData.get("isActive") === "on",
      badge: str(formData, "badge") || null,
      origin: str(formData, "origin") || null,
    },
  });
  revalidatePath("/seller/products");
  revalidatePath("/products");
  revalidatePath("/");
  redirect("/seller/products");
}

export async function toggleSellerProductAction(formData: FormData): Promise<void> {
  const seller = await requireSeller();
  if (!prisma) throw new Error("Database unavailable");
  const id = str(formData, "id");
  if (!id || !(await getOwnedProduct(id, seller.id))) throw new Error("You can only change your own products");
  const current = (await prisma.product.findUnique({ where: { id }, select: { isActive: true } })) as unknown as { isActive: boolean } | null;
  if (current) await prisma.product.update({ where: { id }, data: { isActive: !current.isActive } });
  revalidatePath("/seller/products");
  revalidatePath("/products");
  revalidatePath("/");
}
