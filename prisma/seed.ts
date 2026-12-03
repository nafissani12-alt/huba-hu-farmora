import { PrismaClient } from "@prisma/client";
import { categories, products } from "../src/data/products";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log("Seeding FARMORA categories & products...");

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, nameBn: c.nameBn, description: c.description, image: c.image },
      create: { name: c.name, nameBn: c.nameBn, slug: c.slug, description: c.description, image: c.image },
    });
  }

  const dbCategories = await prisma.category.findMany();
  const bySlug = new Map<string, string>(
    dbCategories.map((c: { slug: string; id: string }): [string, string] => [c.slug, c.id])
  );

  for (const p of products) {
    const categoryId = bySlug.get(p.categorySlug);
    if (!categoryId) throw new Error(`Category not found for product ${p.slug}`);
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name, nameBn: p.nameBn, description: p.description, price: p.price,
        oldPrice: p.oldPrice ?? null, unit: p.unit, image: p.image, stock: p.stock,
        isFeatured: p.isFeatured, isOrganic: p.isOrganic, badge: p.badge ?? null,
        origin: p.origin, categoryId,
      },
      create: {
        name: p.name, nameBn: p.nameBn, slug: p.slug, description: p.description,
        price: p.price, oldPrice: p.oldPrice ?? null, unit: p.unit, image: p.image,
        stock: p.stock, isFeatured: p.isFeatured, isOrganic: p.isOrganic,
        badge: p.badge ?? null, origin: p.origin, categoryId,
      },
    });
  }

  console.log(`Done: ${categories.length} categories, ${products.length} products`);
}

main()
  .catch((e: unknown) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
