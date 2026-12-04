"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "../actions";
import type { AuthState } from "../actions";

const initial: AuthState = { error: null, message: null };

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, initial);
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-[#e8dcc6] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-black text-[#0f2e1d]">Welcome back</h1>
        <p className="mt-1 text-sm text-neutral-500">Login to order and track your deliveries.</p>
        <form action={formAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="text-sm font-semibold">Email</label>
            <input id="email" name="email" type="email" required autoComplete="email" className="mt-1 w-full rounded-xl border border-[#e8dcc6] px-4 py-2.5 text-sm outline-none focus:border-[#185632] focus:ring-2 focus:ring-[#185632]/20" />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-semibold">Password</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className="mt-1 w-full rounded-xl border border-[#e8dcc6] px-4 py-2.5 text-sm outline-none focus:border-[#185632] focus:ring-2 focus:ring-[#185632]/20" />
            <p className="mt-1.5 text-right text-sm"><Link href="/forgot-password" className="font-semibold text-[#185632]">Forgot password?</Link></p>
          </div>
          {state.error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">{state.error}</p>}
          <button disabled={pending} className="w-full rounded-full bg-[#185632] py-3 font-bold text-white hover:bg-[#0f2e1d] disabled:bg-neutral-300">
            {pending ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-neutral-500">New to FARMORA? <Link href="/register" className="font-semibold text-[#185632]">Create an account</Link></p>
      </div>
    </div>
  );
}
