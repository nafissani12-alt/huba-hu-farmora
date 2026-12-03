import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Leaf, Truck } from "lucide-react";

export default function Hero() {
  return (
    <section className="bg-[#0f2e1d] text-white overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 lg:grid-cols-2 lg:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wide"><Leaf className="h-4 w-4 text-amber-400" /> 100% PURE • FARM TO HOME • BANGLADESH</span>
          <h1 className="mt-5 text-4xl font-black leading-[1.05] sm:text-5xl lg:text-6xl">Freshness You<br />Can <span className="text-amber-400">Trust.</span></h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/75 sm:text-lg">Pure mustard oil, desi ghee, Sundarbans honey, khejur gur & aromatic rice — collected directly from farmers, lab-tested, and delivered to your door with Cash on Delivery.</p>
          <div className="mt-7 flex flex-wrap gap-3"><Link href="/#products" className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3 font-bold text-[#0f2e1d] hover:bg-amber-400">Shop Now <ArrowRight className="h-5 w-5" /></Link><Link href="/#categories" className="inline-flex rounded-full border border-white/30 px-6 py-3 font-semibold hover:bg-white/10">Browse Categories</Link></div>
          <div className="mt-8 flex flex-wrap gap-6 text-sm"><span className="flex items-center gap-2"><BadgeCheck className="h-5 w-5 text-amber-400" /> Lab Tested</span><span className="flex items-center gap-2"><Truck className="h-5 w-5 text-amber-400" /> 64 District Delivery</span><span className="font-bold">4.8★ from 2,500+ families</span></div>
        </div>
        <div className="relative hidden lg:block"><div className="relative h-[420px] overflow-hidden rounded-[2rem] border-4 border-white/10"><Image src="/hero.jpg" alt="FARMORA farm products - mustard oil, ghee, honey, gur, rice, dates and spices" fill className="object-cover" priority sizes="50vw" /></div><div className="absolute -bottom-5 -left-5 rounded-2xl bg-white p-4 text-[#0f2e1d] shadow-xl"><p className="text-xs font-bold text-neutral-500">TODAY&apos;S BEST DEAL</p><p className="font-black">Mustard Oil 1L — ৳340</p><p className="text-sm text-red-600 font-bold">Save ৳80 (19% OFF)</p></div></div>
      </div>
    </section>
  );
}
