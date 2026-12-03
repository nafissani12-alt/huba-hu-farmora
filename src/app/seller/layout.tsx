import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { LayoutDashboard, Package, PlusCircle, TrendingUp } from "lucide-react";
import { requireSeller } from "@/lib/admin";
import type { ReactNode } from "react";

const NAV = [
  { href: "/seller", label: "Dashboard", icon: LayoutDashboard },
  { href: "/seller/products", label: "My Products", icon: Package },
  { href: "/seller/products/new", label: "Add Product", icon: PlusCircle },
  { href: "/seller/sales", label: "My Sales", icon: TrendingUp },
];

export default function SellerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><p className="text-neutral-500">Loading seller panel...</p></div>}>
      <SellerShell>{children}</SellerShell>
    </Suspense>
  );
}

async function SellerShell({ children }: { children: ReactNode }) {
  await connection();
  const seller = await requireSeller();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-60 shrink-0">
          <div className="rounded-3xl border border-[#e8dcc6] bg-[#185632] p-5 text-white">
            <p className="font-black tracking-wide">SELLER PANEL</p>
            <p className="mt-0.5 text-xs text-white/60">{seller.name ?? seller.email}</p>
            <nav className="mt-5 space-y-1">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/85 hover:bg-white/10 hover:text-white">
                  <item.icon className="h-4.5 w-4.5" /> {item.label}
                </Link>
              ))}
            </nav>
            <Link href="/" className="mt-5 block rounded-xl bg-white/10 px-3 py-2.5 text-center text-sm font-semibold hover:bg-white/15">← Back to Store</Link>
          </div>
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
