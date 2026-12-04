"use client";

import { useState } from "react";
import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/types";

// Compact quantity selector + Add button for product cards (grid/listing)
export default function CardBuyRow({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const out = product.stock === 0;
  const max = Math.max(1, product.stock);

  function handleAdd(): void {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        unit: product.unit,
        price: product.price,
        image: product.image,
        stock: product.stock,
      },
      qty
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div className="flex items-stretch gap-2">
      <div className="flex items-center rounded-full border-2 border-[#185632]">
        <button
          type="button" aria-label="Decrease quantity" disabled={out || qty <= 1}
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="px-2.5 py-2 text-[#185632] disabled:opacity-30"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-6 text-center text-sm font-black text-[#0f2e1d]" aria-live="polite">{qty}</span>
        <button
          type="button" aria-label="Increase quantity" disabled={out || qty >= max}
          onClick={() => setQty((q) => Math.min(max, q + 1))}
          className="px-2.5 py-2 text-[#185632] disabled:opacity-30"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <button
        type="button" disabled={out} onClick={handleAdd}
        className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#185632] py-2.5 text-sm font-semibold text-white transition hover:bg-[#0f2e1d] disabled:cursor-not-allowed disabled:bg-neutral-300"
      >
        {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
        {out ? "Out of Stock" : added ? "Added!" : "Add to Cart"}
      </button>
    </div>
  );
}
