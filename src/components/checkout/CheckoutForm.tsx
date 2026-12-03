"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { formatBDT } from "@/data/products";

const DISTRICTS = ["Dhaka", "Gazipur", "Narayanganj", "Chattogram", "Khulna", "Rajshahi", "Barishal", "Sylhet", "Rangpur", "Mymensingh", "Cumilla", "Other"];

const inputCls = "mt-1 w-full rounded-xl border border-[#e8dcc6] px-4 py-2.5 text-sm outline-none focus:border-[#185632] focus:ring-2 focus:ring-[#185632]/20";

export default function CheckoutForm({ userName, userPhone }: { userName: string; userPhone: string }) {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [district, setDistrict] = useState("Dhaka");
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [idempotencyKey] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    const existing = window.sessionStorage.getItem("farmora-checkout-key");
    if (existing) return existing;
    const key = window.crypto.randomUUID();
    window.sessionStorage.setItem("farmora-checkout-key", key);
    return key;
  });

  const isDhaka = district === "Dhaka";
  const deliveryCharge = items.length === 0 ? 0 : isDhaka && subtotal >= 1000 ? 0 : isDhaka ? 60 : 120;
  const total = subtotal + deliveryCharge;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (items.length === 0) { setError("Your cart is empty."); return; }
    setPlacing(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: String(form.get("customerName") ?? ""),
          phone: String(form.get("phone") ?? ""),
          address: String(form.get("address") ?? ""),
          district,
          note: String(form.get("note") ?? ""),
          idempotencyKey,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      const data: unknown = await res.json();
      if (!res.ok) {
        const message = typeof data === "object" && data !== null && "error" in data ? String((data as { error: unknown }).error) : "Order failed.";
        setError(message);
        setPlacing(false);
        return;
      }
      const orderNumber = typeof data === "object" && data !== null && "orderNumber" in data ? String((data as { orderNumber: unknown }).orderNumber) : "";
      window.sessionStorage.removeItem("farmora-checkout-key");
      clear();
      router.push(`/checkout/success?order=${encodeURIComponent(orderNumber)}`);
    } catch {
      setError("Network error. Please check your connection and try again.");
      setPlacing(false);
    }
  }

  if (items.length === 0) {
    return <p className="rounded-2xl bg-white p-8 text-center text-neutral-500">Your cart is empty. Add products first, then checkout.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4 rounded-3xl border border-[#e8dcc6] bg-white p-6">
        <h2 className="font-black text-[#0f2e1d]">Delivery Information</h2>
        <div><label htmlFor="customerName" className="text-sm font-semibold">Full name</label><input id="customerName" name="customerName" required defaultValue={userName} className={inputCls} /></div>
        <div><label htmlFor="phone" className="text-sm font-semibold">Phone (01XXXXXXXXX)</label><input id="phone" name="phone" required defaultValue={userPhone} placeholder="01XXXXXXXXX" className={inputCls} /></div>
        <div>
          <label htmlFor="district" className="text-sm font-semibold">District</label>
          <select id="district" value={district} onChange={(e) => setDistrict(e.target.value)} className={inputCls}>
            {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div><label htmlFor="address" className="text-sm font-semibold">Full address</label><textarea id="address" name="address" required rows={3} placeholder="House, Road, Area, Thana" className={inputCls} /></div>
        <div><label htmlFor="note" className="text-sm font-semibold">Note (optional)</label><input id="note" name="note" className={inputCls} /></div>
        <p className="rounded-xl bg-[#fdf8ee] px-4 py-3 text-sm font-medium">Payment: <strong>Cash on Delivery</strong> — pay when your order arrives.</p>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      </div>

      <aside className="h-fit rounded-3xl border border-[#e8dcc6] bg-white p-6">
        <h2 className="font-black text-[#0f2e1d]">Order Summary</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {items.map((i) => (
            <li key={i.productId} className="flex justify-between gap-3"><span>{i.name} × {i.quantity}</span><span className="font-semibold">{formatBDT(i.price * i.quantity)}</span></li>
          ))}
        </ul>
        <div className="mt-4 space-y-1.5 border-t border-[#f5ecd7] pt-4 text-sm">
          <p className="flex justify-between"><span className="text-neutral-500">Subtotal</span><span className="font-bold">{formatBDT(subtotal)}</span></p>
          <p className="flex justify-between"><span className="text-neutral-500">Delivery ({district})</span><span className="font-bold">{deliveryCharge === 0 ? "FREE" : formatBDT(deliveryCharge)}</span></p>
          <p className="flex justify-between text-base"><span className="font-black">Total (COD)</span><span className="font-black text-[#185632]">{formatBDT(total)}</span></p>
        </div>
        <button disabled={placing} className="mt-5 w-full rounded-full bg-[#185632] py-3.5 font-bold text-white hover:bg-[#0f2e1d] disabled:bg-neutral-300">
          {placing ? "Placing order..." : "Place Order — Cash on Delivery"}
        </button>
      </aside>
    </form>
  );
}
