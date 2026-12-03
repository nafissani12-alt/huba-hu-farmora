import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CheckoutForm from "@/components/checkout/CheckoutForm";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10"><p className="text-neutral-500">Loading checkout...</p></div>}>
      <CheckoutContent />
    </Suspense>
  );
}

async function CheckoutContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  let phone = "";
  if (prisma) {
    try {
      const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { phone: true } });
      phone = dbUser?.phone ?? "";
    } catch {
      phone = "";
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-black text-[#0f2e1d]">Checkout</h1>
      <CheckoutForm userName={user.name ?? ""} userPhone={phone} />
    </div>
  );
}
