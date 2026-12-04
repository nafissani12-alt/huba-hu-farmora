"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSuperAdmin } from "@/lib/admin";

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

// ---------- Products ----------

export async function createProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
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
      isFeatured: formData.get("isFeatured") === "on",
      isOrganic: formData.get("isOrganic") === "on",
      badge: str(formData, "badge") || null,
      origin: str(formData, "origin") || null,
    },
  });
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  redirect("/admin/products");
}

export async function updateProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  if (!prisma) throw new Error("Database unavailable");
  const id = str(formData, "id");
  const name = str(formData, "name");
  if (!id || name.length < 2) throw new Error("Invalid product");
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
      isFeatured: formData.get("isFeatured") === "on",
      isOrganic: formData.get("isOrganic") === "on",
      isActive: formData.get("isActive") === "on",
      badge: str(formData, "badge") || null,
      origin: str(formData, "origin") || null,
    },
  });
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  redirect("/admin/products");
}

export async function toggleProductActiveAction(formData: FormData): Promise<void> {
  await requireAdmin();
  if (!prisma) throw new Error("Database unavailable");
  const id = str(formData, "id");
  const current = (await prisma.product.findUnique({ where: { id }, select: { isActive: true } })) as unknown as { isActive: boolean } | null;
  if (current) {
    await prisma.product.update({ where: { id }, data: { isActive: !current.isActive } });
  }
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
}

// ---------- Categories ----------

export async function createCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  if (!prisma) throw new Error("Database unavailable");
  const name = str(formData, "name");
  if (name.length < 2) throw new Error("Category name is required");
  await prisma.category.create({
    data: {
      name,
      nameBn: str(formData, "nameBn") || null,
      slug: slugify(str(formData, "slug") || name),
      description: str(formData, "description") || null,
      image: str(formData, "image") || null,
    },
  });
  revalidatePath("/admin/categories");
  revalidatePath("/");
  redirect("/admin/categories");
}

export async function toggleCategoryActiveAction(formData: FormData): Promise<void> {
  await requireAdmin();
  if (!prisma) throw new Error("Database unavailable");
  const id = str(formData, "id");
  const current = (await prisma.category.findUnique({ where: { id }, select: { isActive: true } })) as unknown as { isActive: boolean } | null;
  if (current) {
    await prisma.category.update({ where: { id }, data: { isActive: !current.isActive } });
  }
  revalidatePath("/admin/categories");
  revalidatePath("/");
}

// ---------- Users ----------

const ROLES = ["CUSTOMER", "SELLER", "ADMIN", "SUPER_ADMIN"] as const;

export async function updateUserRoleAction(formData: FormData): Promise<void> {
  const admin = await requireSuperAdmin();
  if (!prisma) throw new Error("Database unavailable");
  const id = str(formData, "id");
  const role = str(formData, "role");
  if (!id || !(ROLES as readonly string[]).includes(role)) throw new Error("Invalid role");
  if (id === admin.id && role !== "SUPER_ADMIN") throw new Error("You cannot remove your own super admin role");
  await prisma.user.update({ where: { id }, data: { role: role as (typeof ROLES)[number] } });
  revalidatePath("/admin/customers");
}

// ---------- Orders & Shipments ----------

const ORDER_STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
const SHIPMENT_STATUSES = ["PENDING", "BOOKED", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "RETURNED"] as const;

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  if (!prisma) throw new Error("Database unavailable");
  const id = str(formData, "id");
  const status = str(formData, "status");
  if (!id || !(ORDER_STATUSES as readonly string[]).includes(status)) throw new Error("Invalid status");
  await prisma.order.update({
    where: { id },
    data: {
      status: status as (typeof ORDER_STATUSES)[number],
      paymentStatus: status === "DELIVERED" ? "PAID" : undefined,
    },
  });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/account/orders");
}

export async function saveShipmentAction(formData: FormData): Promise<void> {
  await requireAdmin();
  if (!prisma) throw new Error("Database unavailable");
  const orderId = str(formData, "orderId");
  const providerRaw = str(formData, "provider");
  if (!orderId || (providerRaw !== "PATHAO" && providerRaw !== "REDX")) throw new Error("Invalid courier");
  const provider = providerRaw as "PATHAO" | "REDX";
  const status = str(formData, "status");
  const weight = str(formData, "parcelWeightKg");
  const data = {
    provider,
    consignmentId: str(formData, "consignmentId") || null,
    trackingUrl: str(formData, "trackingUrl") || null,
    parcelWeightKg: weight ? weight : null,
    deliveryCharge: num(formData, "deliveryCharge") || null,
    codAmount: num(formData, "codAmount") || null,
    status: (SHIPMENT_STATUSES as readonly string[]).includes(status) ? (status as (typeof SHIPMENT_STATUSES)[number]) : "BOOKED",
    settlementStatus: formData.get("settled") === "on" ? ("SETTLED" as const) : ("PENDING" as const),
    settledAt: formData.get("settled") === "on" ? new Date() : null,
  };
  await prisma.shipment.upsert({
    where: { orderId },
    update: data,
    create: { orderId, ...data },
  });
  // Booking a courier moves the order forward automatically
  if (data.status === "DELIVERED") {
    await prisma.order.update({ where: { id: orderId }, data: { status: "DELIVERED", paymentStatus: "PAID" } });
  } else if (data.status === "BOOKED" || data.status === "PICKED_UP" || data.status === "IN_TRANSIT") {
    await prisma.order.update({ where: { id: orderId }, data: { status: "SHIPPED" } });
  }
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath("/account/orders");
  redirect(`/admin/orders/${orderId}`);
}

// ---------- Expenses (Accounts / Profit & Loss) ----------

const EXPENSE_CATEGORIES = ["PRODUCT_PURCHASE", "COURIER", "PACKAGING", "MARKETING", "SALARY", "RENT", "UTILITY", "OTHER"] as const;

export async function createExpenseAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  if (!prisma) throw new Error("Database unavailable");
  const title = str(formData, "title");
  const amount = num(formData, "amount");
  if (title.length < 2) throw new Error("Expense title is required");
  if (amount <= 0) throw new Error("Amount must be greater than 0");
  const categoryRaw = str(formData, "category");
  const category = (EXPENSE_CATEGORIES as readonly string[]).includes(categoryRaw) ? categoryRaw : "OTHER";
  const dateRaw = str(formData, "expenseDate");
  const parsedDate = dateRaw ? new Date(`${dateRaw}T12:00:00`) : new Date();
  await prisma.expense.create({
    data: {
      title,
      category: category as never,
      amount,
      note: str(formData, "note") || null,
      expenseDate: Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
      createdById: admin.id,
    },
  });
  revalidatePath("/admin/accounts");
  redirect("/admin/accounts");
}

export async function deleteExpenseAction(formData: FormData): Promise<void> {
  await requireAdmin();
  if (!prisma) throw new Error("Database unavailable");
  const id = str(formData, "id");
  if (!id) throw new Error("Invalid expense");
  await prisma.expense.delete({ where: { id } });
  revalidatePath("/admin/accounts");
  redirect("/admin/accounts");
}
