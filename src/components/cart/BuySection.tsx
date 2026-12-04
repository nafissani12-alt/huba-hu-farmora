"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus, ShoppingCart, Zap } from "lucide-react";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/types";

// Quantity selector + Add to Cart + Buy Now (product details page)
export default function BuySection({ product }: { product: Product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const out = product.stock === 0;
  const max = Math.max(1, product.stock);

  function addCurrent(): void {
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
  }

  function handleAdd(): void {
    addCurrent();
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  }

  function handleBuyNow(): void {
    addCurrent();
    router.push("/checkout");
  }

  return (
    <div>
      <div className="flex flex-wrap items-stretch gap-3">
        <div className="flex items-center rounded-full border-2 border-[#185632]">
          <button
            type="button" aria-label="Decrease quantity" disabled={out || qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="px-3.5 py-3 text-[#185632] disabled:opacity-30"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-8 text-center text-base font-black text-[#0f2e1d]" aria-live="polite">{qty}</span>
          <button
            type="button" aria-label="Increase quantity" disabled={out || qty >= max}
            onClick={() => setQty((q) => Math.min(max, q + 1))}
            className="px-3.5 py-3 text-[#185632] disabled:opacity-30"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button" disabled={out} onClick={handleAdd}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#185632] px-6 py-3.5 text-base font-semibold text-white transition hover:bg-[#0f2e1d] disabled:cursor-not-allowed disabled:bg-neutral-300"
        >
          {added ? <Check className="h-5 w-5" /> : <ShoppingCart className="h-5 w-5" />}
          {out ? "Out of Stock" : added ? "Added!" : "Add to Cart"}
        </button>
      </div>

      <button
        type="button" disabled={out} onClick={handleBuyNow}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#d97706] px-6 py-3.5 text-base font-bold text-white transition hover:bg-[#b45309] disabled:cursor-not-allowed disabled:bg-neutral-300"
      >
        <Zap className="h-5 w-5" /> Buy Now — Cash on Delivery
      </button>
      <p className="mt-2 text-center text-xs text-neutral-400">Buy Now nile soja checkout page e jaben</p>
    </div>
  );
}
