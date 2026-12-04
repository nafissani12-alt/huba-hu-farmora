import { prisma } from "@/lib/prisma";
import { cacheLife } from "next/cache";
import { categories as fallbackCategories, products as fallbackProducts } from "@/data/products";
import type { Category, Product } from "@/types";

// Data layer: reads from PostgreSQL (Supabase) via Prisma.
// If the DB is unreachable (e.g. local dev without .env), it falls back to
// the static sample data so the storefront never breaks.

interface DbCategory {
  id: string;
  name: string;
  nameBn: string | null;
  slug: string;
  description: string | null;
  image: string | null;
  _count: { products: number };
}

interface DbProduct {
  id: string;
  name: string;
  nameBn: string | null;
  slug: string;
  description: string;
  price: number;
  oldPrice: number | null;
  unit: string;
  image: string;
  stock: number;
  isFeatured: boolean;
  isOrganic: boolean;
  badge: string | null;
  origin: string | null;
  category: { slug: string; name: string };
  seller: { name: string | null } | null;
  reviews: { rating: number }[];
}

function mapCategory(c: DbCategory): Category {
  return {
    id: c.id,
    name: c.name,
    nameBn: c.nameBn ?? "",
    slug: c.slug,
    description: c.description ?? "",
    image: c.image || "/products/sundarbans-honey.jpg",
    productCount: c._count.products,
    icon: "🌿",
  };
}

function mapProduct(p: DbProduct): Product {
  const reviews = p.reviews.length;
  const rating = reviews > 0 ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / reviews : 0;
  return {
    id: p.id,
    name: p.name,
    nameBn: p.nameBn ?? "",
    slug: p.slug,
    description: p.description,
    price: p.price,
    oldPrice: p.oldPrice ?? undefined,
    unit: p.unit,
    categorySlug: p.category.slug,
    categoryName: p.category.name,
    image: p.image,
    rating: Math.round(rating * 10) / 10,
    reviews,
    stock: p.stock,
    isFeatured: p.isFeatured,
    isOrganic: p.isOrganic,
    badge: p.badge ?? undefined,
    origin: p.origin ?? "Bangladesh",
    sellerName: p.seller?.name ?? undefined,
  };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  if (!prisma) return fallbackCategories;
  try {
    const rows = (await prisma.category.findMany({
      where: { isActive: true },
      include: { _count: { select: { products: true } } },
      orderBy: { createdAt: "asc" },
    })) as unknown as DbCategory[];
    if (rows.length === 0) return fallbackCategories;
    return rows.map(mapCategory);
  } catch {
    return fallbackCategories;
  }
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  if (!prisma) return fallbackProducts;
  try {
    const rows = (await prisma.product.findMany({
      where: { isActive: true },
      include: { category: true, reviews: { select: { rating: true } }, seller: { select: { name: true } } },
      orderBy: { createdAt: "asc" },
    })) as unknown as DbProduct[];
    if (rows.length === 0) return fallbackProducts;
    return rows.map(mapProduct);
  } catch {
    return fallbackProducts;
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");
  if (!prisma) return fallbackProducts.find((p) => p.slug === slug) ?? null;
  try {
    const row = (await prisma.product.findUnique({
      where: { slug },
      include: { category: true, reviews: { select: { rating: true } }, seller: { select: { name: true } } },
    })) as unknown as DbProduct | null;
    if (row) return mapProduct(row);
  } catch {
    // fall through to static data
  }
  return fallbackProducts.find((p) => p.slug === slug) ?? null;
}
