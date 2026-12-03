"use client";

import { useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/types";

export default function AddToCartButton({ product, large = false }: { product: Product; large?: boolean }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const out = product.stock === 0;

  function handleAdd(): void {
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      unit: product.unit,
      price: product.price,
      image: product.image,
      stock: product.stock,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  return (
    <button
      type="button"
      disabled={out}
      onClick={handleAdd}
      className={`flex w-full items-center justify-center gap-2 rounded-full bg-[#185632] font-semibold text-white transition hover:bg-[#0f2e1d] disabled:cursor-not-allowed disabled:bg-neutral-300 ${large ? "py-3.5 text-base" : "py-2.5 text-sm"}`}
    >
      {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
      {out ? "Out of Stock" : added ? "Added!" : "Add to Cart"}
    </button>
  );
}
