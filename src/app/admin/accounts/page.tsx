import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatBDT } from "@/data/products";
import { createExpenseAction, deleteExpenseAction } from "../actions";

interface Props { searchParams: Promise<{ period?: string }> }

interface OrderRow { total: number; createdAt: Date }
interface ExpenseRow {
  id: string; title: string; category: string; amount: number;
  note: string | null; expenseDate: Date; createdAt: Date;
}

// The Expense model is new; access it through a locally-typed delegate so the
// page type-checks even before `prisma generate` runs on the dev machine.
type ExpenseDelegate = { findMany: (args?: unknown) => Promise<ExpenseRow[]> };

const CATEGORIES: { value: string; label: string }[] = [
  { value: "PRODUCT_PURCHASE", label: "Product Purchase" },
  { value: "COURIER", label: "Courier" },
  { value: "PACKAGING", label: "Packaging" },
  { value: "MARKETING", label: "Marketing" },
  { value: "SALARY", label: "Salary" },
  { value: "RENT", label: "Rent" },
  { value: "UTILITY", label: "Utility / Bills" },
  { value: "OTHER", label: "Other" },
];
const catLabel = (v: string) => CATEGORIES.find((c) => c.value === v)?.label ?? v;
const inputCls = "mt-1 w-full rounded-xl border border-[#e8dcc6] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#185632]";

export default function AccountsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="text-neutral-500">Loading accounts...</p>}>
      <AccountsContent searchParams={searchParams} />
    </Suspense>
  );
}

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

async function AccountsContent({ searchParams }: Props) {
  await connection();
  const { period: periodRaw } = await searchParams;
  const period = periodRaw === "last" || periodRaw === "all" ? periodRaw : "month";

  let orders: OrderRow[] = [];
  let expenses: ExpenseRow[] = [];
  if (prisma) {
    try {
      orders = (await prisma.order.findMany({
        where: { status: { not: "CANCELLED" } },
        select: { total: true, createdAt: true },
      })) as unknown as OrderRow[];
      const expenseDb = (prisma as unknown as { expense: ExpenseDelegate }).expense;
      expenses = await expenseDb.findMany({ orderBy: { expenseDate: "desc" } });
    } catch { orders = []; expenses = []; }
  }

  const now = new Date();
  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const inPeriod = (d: Date) =>
    period === "all" ? true :
    period === "last" ? d >= startOfLastMonth && d < startOfThisMonth :
    d >= startOfThisMonth;

  const pOrders = orders.filter((o) => inPeriod(new Date(o.createdAt)));
  const pExpenses = expenses.filter((e) => inPeriod(new Date(e.expenseDate)));
  const revenue = pOrders.reduce((s, o) => s + o.total, 0);
  const expenseTotal = pExpenses.reduce((s, e) => s + e.amount, 0);
  const net = revenue - expenseTotal;

  const byCategory = CATEGORIES.map((c) => ({
    label: c.label,
    total: pExpenses.filter((e) => e.category === c.value).reduce((s, e) => s + e.amount, 0),
  })).filter((c) => c.total > 0).sort((a, b) => b.total - a.total);

  // Last 6 months summary
  const months: string[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(monthKey(d));
  }
  const monthly = months.map((key) => {
    const rev = orders.filter((o) => monthKey(new Date(o.createdAt)) === key).reduce((s, o) => s + o.total, 0);
    const exp = expenses.filter((e) => monthKey(new Date(e.expenseDate)) === key).reduce((s, e) => s + e.amount, 0);
    return { key, label: monthLabel(key), rev, exp, net: rev - exp };
  });

  const periodTabs = [
    { key: "month", label: "This Month" },
    { key: "last", label: "Last Month" },
    { key: "all", label: "All Time" },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black text-[#0f2e1d]">Accounts — Profit & Loss</h1>
        <div className="flex gap-1.5">
          {periodTabs.map((t) => (
            <Link key={t.key} href={`/admin/accounts?period=${t.key}`}
              className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${period === t.key ? "bg-[#185632] text-white" : "border border-[#e8dcc6] bg-white text-neutral-600"}`}>
              {t.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-3xl border border-[#e8dcc6] bg-white p-5">
          <p className="text-xs font-bold tracking-wide text-neutral-400">REVENUE (SALES)</p>
          <p className="mt-1 text-2xl font-black text-[#0f2e1d]">{formatBDT(revenue)}</p>
          <p className="text-xs text-neutral-400">{pOrders.length} orders (excl. cancelled)</p>
        </div>
        <div className="rounded-3xl border border-[#e8dcc6] bg-white p-5">
          <p className="text-xs font-bold tracking-wide text-neutral-400">TOTAL EXPENSES</p>
          <p className="mt-1 text-2xl font-black text-red-600">{formatBDT(expenseTotal)}</p>
          <p className="text-xs text-neutral-400">{pExpenses.length} entries</p>
        </div>
        <div className={`rounded-3xl border p-5 ${net >= 0 ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}>
          <p className="text-xs font-bold tracking-wide text-neutral-500">{net >= 0 ? "NET PROFIT" : "NET LOSS"}</p>
          <p className={`mt-1 text-2xl font-black ${net >= 0 ? "text-green-700" : "text-red-700"}`}>{formatBDT(Math.abs(net))}</p>
          <p className="text-xs text-neutral-400">Revenue − Expenses</p>
        </div>
        <div className="rounded-3xl border border-[#e8dcc6] bg-white p-5">
          <p className="text-xs font-bold tracking-wide text-neutral-400">TOP EXPENSE</p>
          <p className="mt-1 text-2xl font-black text-[#0f2e1d]">{byCategory[0]?.label ?? "—"}</p>
          <p className="text-xs text-neutral-400">{byCategory[0] ? formatBDT(byCategory[0].total) : "No expenses yet"}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="h-fit rounded-3xl border border-[#e8dcc6] bg-white p-5">
          <h2 className="font-black text-[#0f2e1d]">Monthly Summary (last 6 months)</h2>
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="text-left text-xs tracking-wide text-neutral-400">
                <th className="py-1.5">MONTH</th><th className="py-1.5 text-right">REVENUE</th>
                <th className="py-1.5 text-right">EXPENSE</th><th className="py-1.5 text-right">PROFIT</th>
              </tr>
            </thead>
            <tbody>
              {monthly.map((m) => (
                <tr key={m.key} className="border-t border-[#f5ecd7]">
                  <td className="py-2 font-medium">{m.label}</td>
                  <td className="py-2 text-right">{formatBDT(m.rev)}</td>
                  <td className="py-2 text-right text-red-600">{formatBDT(m.exp)}</td>
                  <td className={`py-2 text-right font-bold ${m.net >= 0 ? "text-green-700" : "text-red-700"}`}>{formatBDT(m.net)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {byCategory.length > 0 && (
            <>
              <h3 className="mt-5 font-black text-[#0f2e1d]">Expenses by Category (selected period)</h3>
              <ul className="mt-2 space-y-1.5 text-sm">
                {byCategory.map((c) => (
                  <li key={c.label} className="flex justify-between border-t border-[#f5ecd7] pt-1.5">
                    <span>{c.label}</span><span className="font-semibold">{formatBDT(c.total)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <div className="space-y-6">
          <form action={createExpenseAction} className="space-y-3 rounded-3xl border border-[#e8dcc6] bg-white p-5">
            <h2 className="font-black text-[#0f2e1d]">Add Expense</h2>
            <div><label className="text-sm font-semibold" htmlFor="title">Title</label>
              <input id="title" name="title" required placeholder="e.g. Mustard oil purchase — Pabna" className={inputCls} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-sm font-semibold" htmlFor="category">Category</label>
                <select id="category" name="category" className={inputCls}>
                  {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select></div>
              <div><label className="text-sm font-semibold" htmlFor="amount">Amount (৳)</label>
                <input id="amount" name="amount" type="number" min="1" required className={inputCls} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-sm font-semibold" htmlFor="expenseDate">Date</label>
                <input id="expenseDate" name="expenseDate" type="date" className={inputCls} /></div>
              <div><label className="text-sm font-semibold" htmlFor="note">Note (optional)</label>
                <input id="note" name="note" className={inputCls} /></div>
            </div>
            <button className="w-full rounded-full bg-[#185632] py-2.5 font-bold text-white hover:bg-[#0f2e1d]">Add Expense</button>
          </form>

          <section className="rounded-3xl border border-[#e8dcc6] bg-white p-5">
            <h2 className="font-black text-[#0f2e1d]">Recent Expenses</h2>
            {expenses.length === 0 ? (
              <p className="mt-3 text-sm text-neutral-500">No expenses recorded yet. Add your first expense above.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {expenses.slice(0, 20).map((e) => (
                  <li key={e.id} className="flex items-start justify-between gap-3 border-t border-[#f5ecd7] pt-2 text-sm">
                    <div>
                      <p className="font-semibold">{e.title}</p>
                      <p className="text-xs text-neutral-400">
                        {catLabel(e.category)} • {new Date(e.expenseDate).toLocaleDateString("en-GB", { dateStyle: "medium" })}
                        {e.note && <> • {e.note}</>}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-red-600">−{formatBDT(e.amount)}</span>
                      <form action={deleteExpenseAction}>
                        <input type="hidden" name="id" value={e.id} />
                        <button className="rounded-full border border-red-200 px-2.5 py-1 text-xs font-bold text-red-600 hover:bg-red-50" aria-label={`Delete ${e.title}`}>Delete</button>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <p className="mt-4 text-xs text-neutral-400">Revenue counts all non-cancelled orders (including delivery charges collected). Product purchase costs should be recorded as expenses to see the true profit.</p>
    </div>
  );
}
