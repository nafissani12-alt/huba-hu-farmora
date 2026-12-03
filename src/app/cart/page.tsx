"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatBDT } from "@/data/products";

export default function CartPage() {
  const { items, subtotal, setQuantity, removeItem, clear } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-3xl font-black text-[#0f2e1d]">Your cart is empty</h1>
        <p className="mt-2 text-neutral-500">Add some pure farm products to get started.</p>
        <Link href="/products" className="mt-6 inline-block rounded-full bg-[#185632] px-6 py-3 font-bold text-white">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-black text-[#0f2e1d]">Shopping Cart</h1>
      <div className="mt-6 space-y-3">
        {items.map((item) => (
          <div key={item.productId} className="flex items-center gap-4 rounded-2xl border border-[#e8dcc6] bg-white p-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
              <Image src={item.image} alt={item.name} fill className="object-cover" sizes="80px" />
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/products/${item.slug}`} className="font-bold text-[#0f2e1d] hover:underline">{item.name}</Link>
              <p className="text-sm text-neutral-500">{item.unit} • {formatBDT(item.price)}</p>
              <div className="mt-2 flex items-center gap-2">
                <button aria-label="Decrease quantity" onClick={() => setQuantity(item.productId, item.quantity - 1)} className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e8dcc6] hover:bg-[#fdf8ee]"><Minus className="h-4 w-4" /></button>
                <span className="w-8 text-center font-bold">{item.quantity}</span>
                <button aria-label="Increase quantity" onClick={() => setQuantity(item.productId, item.quantity + 1)} className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e8dcc6] hover:bg-[#fdf8ee]"><Plus className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="text-right">
              <p className="font-black text-[#185632]">{formatBDT(item.price * item.quantity)}</p>
              <button onClick={() => removeItem(item.productId)} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:underline"><Trash2 className="h-4 w-4" /> Remove</button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-[#e8dcc6] bg-white p-5">
        <div className="flex justify-between text-sm"><span className="text-neutral-500">Subtotal</span><span className="font-bold">{formatBDT(subtotal)}</span></div>
        <p className="mt-2 text-sm text-neutral-500">Delivery charge is calculated at checkout: Dhaka ৳60 (free over ৳1000), outside Dhaka ৳120. Pay by Cash on Delivery.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/checkout" className="rounded-full bg-[#185632] px-6 py-3 font-bold text-white hover:bg-[#0f2e1d]">Proceed to Checkout</Link>
          <button onClick={clear} className="rounded-full border border-[#e8dcc6] px-6 py-3 font-semibold hover:bg-[#fdf8ee]">Clear Cart</button>
        </div>
      </div>
    </div>
  );
}
