import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

interface Props {
  searchParams: Promise<{ order?: string }>;
}

async function SuccessContent({ searchParams }: Props) {
  const { order } = await searchParams;
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <CheckCircle2 className="mx-auto h-16 w-16 text-[#185632]" />
      <h1 className="mt-4 text-3xl font-black text-[#0f2e1d]">Order placed successfully!</h1>
      {order && <p className="mt-2 text-lg">Order Number: <strong className="text-[#185632]">{order}</strong></p>}
      <p className="mt-3 leading-7 text-neutral-600">Thank you for shopping with FARMORA. We will call you to confirm your order. Please keep the total amount ready — payment is Cash on Delivery.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/account/orders" className="rounded-full bg-[#185632] px-6 py-3 font-bold text-white">Track My Orders</Link>
        <Link href="/products" className="rounded-full border border-[#e8dcc6] px-6 py-3 font-semibold">Continue Shopping</Link>
      </div>
    </div>
  );
}

export default function SuccessPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-xl px-4 py-16 text-center text-neutral-500">Loading...</div>}>
      <SuccessContent searchParams={searchParams} />
    </Suspense>
  );
}
