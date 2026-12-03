import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { updateUserRoleAction } from "../actions";

const ROLES = ["CUSTOMER", "SELLER", "ADMIN", "SUPER_ADMIN"];

interface CustomerRow {
  id: string; name: string | null; email: string; phone: string | null; role: string; createdAt: Date;
  _count: { orders: number };
}

export default async function AdminCustomersPage() {
  await connection();
  const viewer = await requireAdmin();
  const canManageRoles = viewer.role === "SUPER_ADMIN";
  let customers: CustomerRow[] = [];
  if (prisma) {
    try {
      customers = (await prisma.user.findMany({ include: { _count: { select: { orders: true } } }, orderBy: { createdAt: "desc" } })) as unknown as CustomerRow[];
    } catch { customers = []; }
  }

  return (
    <div>
      <h1 className="text-2xl font-black text-[#0f2e1d]">Customers ({customers.length})</h1>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-[#e8dcc6] bg-white">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead><tr className="border-b border-[#f5ecd7] text-xs uppercase tracking-wide text-neutral-500"><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Orders</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Joined</th>{canManageRoles && <th className="px-4 py-3">Change Role</th>}</tr></thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} className="border-b border-[#fbf6ea] last:border-0">
                <td className="px-4 py-3 font-semibold">{c.name ?? "—"}</td>
                <td className="px-4 py-3">{c.email}</td>
                <td className="px-4 py-3">{c.phone ?? "—"}</td>
                <td className="px-4 py-3">{c._count.orders}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${c.role === "SUPER_ADMIN" ? "bg-amber-500 text-white" : c.role === "ADMIN" ? "bg-[#0f2e1d] text-white" : "bg-[#f0f7f2] text-[#185632]"}`}>{c.role}</span></td>
                <td className="px-4 py-3 text-neutral-500">{c.createdAt.toLocaleDateString("en-GB", { dateStyle: "medium" })}</td>
                {canManageRoles && (
                  <td className="px-4 py-3">
                    <form key={`${c.id}-${c.role}`} action={updateUserRoleAction} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={c.id} />
                      <select name="role" defaultValue={c.role} className="rounded-lg border border-[#e8dcc6] px-2 py-1.5 text-xs font-semibold" aria-label={`Role for ${c.email}`}>
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <button className="rounded-full bg-[#185632] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0f2e1d]">Save</button>
                    </form>
                  </td>
                )}
              </tr>
            ))}
            {customers.length === 0 && <tr><td colSpan={canManageRoles ? 7 : 6} className="px-4 py-8 text-center text-neutral-500">No customers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
