import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { LayoutDashboard, Package, FolderTree, ShoppingBag, Users, Wallet } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import type { ReactNode } from "react";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/accounts", label: "Accounts (P&L)", icon: Wallet },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><p className="text-neutral-500">Loading admin...</p></div>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: ReactNode }) {
  await connection();
  const admin = await requireAdmin();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="lg:w-60 shrink-0">
          <div className="rounded-3xl border border-[#e8dcc6] bg-[#0f2e1d] p-5 text-white">
            <p className="font-black tracking-wide">FARMORA ADMIN</p>
            <p className="mt-0.5 text-xs text-white/60">{admin.email}</p>
            <p className="mt-1.5 inline-block rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold tracking-wide">{admin.role === "SUPER_ADMIN" ? "⭐ SUPER ADMIN (Owner)" : "ADMIN (Staff)"}</p>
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
