import Link from "next/link";
import { Leaf, MapPin, Phone, Mail, ShieldCheck, Truck, CreditCard } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#0f2e1d] text-white mt-0">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#0f2e1d]"><Leaf className="h-6 w-6" /></span><span className="text-xl font-black">FARMORA</span></div>
          <p className="mt-4 text-sm leading-6 text-white/70">Farm-to-home pure food from trusted Bangladeshi farmers. No adulteration, no compromise.</p>
          <div className="mt-4 space-y-2 text-sm text-white/80"><p className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" /> House 20, Niribili Gate, Mohammadia Housing Main Road, Dhaka 1207, Bangladesh</p><p className="flex gap-2"><Phone className="h-4 w-4" /> 01540-405376</p><p className="flex gap-2"><Mail className="h-4 w-4" /> hello@farmora.com.bd</p></div>
        </div>
        <div><h3 className="font-bold">Quick Links</h3><ul className="mt-4 space-y-2.5 text-sm text-white/70"><li><Link href="/#products" className="hover:text-white">Shop All</Link></li><li><Link href="/#categories" className="hover:text-white">Categories</Link></li><li><Link href="/#about" className="hover:text-white">About Us</Link></li><li><Link href="/" className="hover:text-white">Track Order</Link></li></ul></div>
        <div><h3 className="font-bold">Customer Care</h3><ul className="mt-4 space-y-2.5 text-sm text-white/70"><li>Cash on Delivery</li><li>Easy Return Policy</li><li>Delivery: 24-72 hours</li><li>Inside Dhaka ৳60 / Outside ৳120</li></ul></div>
        <div><h3 className="font-bold">Why Farmora?</h3><ul className="mt-4 space-y-3 text-sm text-white/80"><li className="flex gap-2"><ShieldCheck className="h-5 w-5 text-amber-400" /> Lab-tested pure products</li><li className="flex gap-2"><Truck className="h-5 w-5 text-amber-400" /> Pathao & RedX delivery</li><li className="flex gap-2"><CreditCard className="h-5 w-5 text-amber-400" /> Pay cash on delivery</li></ul></div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/60">© 2026 FARMORA — CSE-3112 Group Project. Made in Bangladesh.</div>
    </footer>
  );
}
