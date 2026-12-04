"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-[#e8dcc6] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-black text-[#0f2e1d]">Forgot password?</h1>
        <p className="mt-1 text-sm text-neutral-500">Enter your account email and we will send you a password reset link.</p>

        {sent ? (
          <div className="mt-6 space-y-4">
            <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
              ✅ Reset link sent! Check your email inbox (and spam folder) and click the link to set a new password.
            </p>
            <p className="text-center text-sm text-neutral-500">
              <Link href="/login" className="font-semibold text-[#185632]">Back to login</Link>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="text-sm font-semibold">Email</label>
              <input
                id="email" type="email" required autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e8dcc6] px-4 py-2.5 text-sm outline-none focus:border-[#185632] focus:ring-2 focus:ring-[#185632]/20"
              />
            </div>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">{error}</p>}
            <button disabled={pending} className="w-full rounded-full bg-[#185632] py-3 font-bold text-white hover:bg-[#0f2e1d] disabled:bg-neutral-300">
              {pending ? "Sending..." : "Send Reset Link"}
            </button>
            <p className="text-center text-sm text-neutral-500">
              Remembered it? <Link href="/login" className="font-semibold text-[#185632]">Back to login</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
