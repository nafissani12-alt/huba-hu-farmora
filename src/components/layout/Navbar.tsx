"use client";
import Link from "next/link";
import { useState } from "react";
import { Leaf, Menu, Phone, Search, ShoppingCart, User, X } from "lucide-react";
import { useCart } from "@/context/CartContext";

const links = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/products" },
  { label: "Categories", href: "/#categories" },
  { label: "About", href: "/#about" },
];

export default function Navbar() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  return (
    <header className="sticky top-0 z-50 shadow-sm">
      <div className="bg-[#0f2e1d] text-white text-xs sm:text-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2">
          <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> Hotline: 09612-345678 | Cash on Delivery Nationwide</p>
          <p className="hidden md:block">Free delivery inside Dhaka on orders over ৳1000</p>
        </div>
      </div>
      <nav className="bg-[#fffdf7]/95 backdrop-blur border-b border-[#e8dcc6]" aria-label="Main">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#185632] text-white"><Leaf className="h-6 w-6" /></span>
            <span className="leading-none"><span className="block text-[22px] font-black tracking-tight text-[#0f2e1d]">FARMORA</span><span className="block text-[10px] font-bold tracking-[0.18em] text-[#d97706]">FRESHNESS YOU CAN TRUST</span></span>
          </Link>
          <form className="hidden flex-1 md:flex" onSubmit={(e) => e.preventDefault()} role="search">
            <label className="sr-only" htmlFor="search">Search products</label>
            <div className="relative w-full max-w-xl mx-auto">
              <input id="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search mustard oil, honey, rice..." className="w-full rounded-full border border-[#e8dcc6] bg-white py-2.5 pl-4 pr-11 text-sm outline-none focus:border-[#185632] focus:ring-2 focus:ring-[#185632]/20" />
              <button aria-label="Search" className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#185632] text-white"><Search className="h-4 w-4" /></button>
            </div>
          </form>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/account/orders" className="hidden sm:flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium hover:bg-[#f0f7f2]"><User className="h-5 w-5" /> Account</Link>
            <Link href="/cart" className="relative flex items-center gap-1.5 rounded-full bg-[#185632] px-4 py-2 text-sm font-semibold text-white hover:bg-[#143f27]"><ShoppingCart className="h-5 w-5" /> Cart <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[11px] font-bold">{count}</span></Link>
            <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
          </div>
        </div>
        <div className="hidden md:block border-t border-[#f5ecd7]"><div className="mx-auto flex max-w-7xl gap-1 px-4">{links.map(l => <Link key={l.label} href={l.href} className="px-4 py-2.5 text-sm font-medium hover:text-[#185632]">{l.label}</Link>)}</div></div>
        {open && <div className="md:hidden border-t px-4 py-3 space-y-1">{links.map(l => <Link key={l.label} href={l.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#f0f7f2]">{l.label}</Link>)}</div>}
      </nav>
    </header>
  );
}
