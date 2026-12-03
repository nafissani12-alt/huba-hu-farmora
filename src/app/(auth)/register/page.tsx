"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "../actions";
import type { AuthState } from "../actions";

const initial: AuthState = { error: null, message: null };

const inputCls = "mt-1 w-full rounded-xl border border-[#e8dcc6] px-4 py-2.5 text-sm outline-none focus:border-[#185632] focus:ring-2 focus:ring-[#185632]/20";

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(registerAction, initial);
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-[#e8dcc6] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-black text-[#0f2e1d]">Create your account</h1>
        <p className="mt-1 text-sm text-neutral-500">Order pure farm food with Cash on Delivery.</p>
        <form action={formAction} className="mt-6 space-y-4">
          <div><label htmlFor="name" className="text-sm font-semibold">Full name</label><input id="name" name="name" required autoComplete="name" className={inputCls} /></div>
          <div><label htmlFor="phone" className="text-sm font-semibold">Phone (optional)</label><input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" className={inputCls} /></div>
          <div><label htmlFor="email" className="text-sm font-semibold">Email</label><input id="email" name="email" type="email" required autoComplete="email" className={inputCls} /></div>
          <div><label htmlFor="password" className="text-sm font-semibold">Password</label><input id="password" name="password" type="password" required minLength={6} autoComplete="new-password" className={inputCls} /><p className="mt-1 text-xs text-neutral-400">At least 6 characters</p></div>
          {state.error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">{state.error}</p>}
          {state.message && <p role="status" className="rounded-xl bg-green-50 px-4 py-2.5 text-sm font-medium text-green-700">{state.message}</p>}
          <button disabled={pending} className="w-full rounded-full bg-[#185632] py-3 font-bold text-white hover:bg-[#0f2e1d] disabled:bg-neutral-300">
            {pending ? "Creating account..." : "Register"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-neutral-500">Already have an account? <Link href="/login" className="font-semibold text-[#185632]">Login</Link></p>
      </div>
    </div>
  );
}
