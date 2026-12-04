"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Status = "checking" | "ready" | "invalid" | "done";

export default function ResetPasswordPage() {
  const [status, setStatus] = useState<Status>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || session) setStatus("ready");
    });

    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!active) return;
        if (data.session) { setStatus("ready"); return; }
        // If the recovery code is still in the URL, exchange it manually.
        const code = new URLSearchParams(window.location.search).get("code");
        if (code) {
          try {
            const { data: ex } = await supabase.auth.exchangeCodeForSession(code);
            if (!active) return;
            if (ex.session) { setStatus("ready"); return; }
          } catch { /* fall through to invalid */ }
        }
        if (active) setStatus((s) => (s === "ready" ? s : "invalid"));
      } catch {
        if (active) setStatus((s) => (s === "ready" ? s : "invalid"));
      }
    })();

    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setPending(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      await supabase.auth.signOut();
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update the password. Please request a new reset link.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-[#e8dcc6] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-black text-[#0f2e1d]">Set a new password</h1>

        {status === "checking" && <p className="mt-4 text-sm text-neutral-500">Checking your reset link...</p>}

        {status === "invalid" && (
          <div className="mt-6 space-y-4">
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              This reset link is invalid or has expired. Please request a new one.
            </p>
            <p className="text-center text-sm">
              <Link href="/forgot-password" className="font-semibold text-[#185632]">Request a new reset link</Link>
            </p>
          </div>
        )}

        {status === "done" && (
          <div className="mt-6 space-y-4">
            <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
              ✅ Password updated! You can now login with your new password.
            </p>
            <p className="text-center text-sm">
              <Link href="/login" className="font-semibold text-[#185632]">Go to login</Link>
            </p>
          </div>
        )}

        {status === "ready" && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="password" className="text-sm font-semibold">New password</label>
              <input
                id="password" type="password" required autoComplete="new-password" value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e8dcc6] px-4 py-2.5 text-sm outline-none focus:border-[#185632] focus:ring-2 focus:ring-[#185632]/20"
              />
            </div>
            <div>
              <label htmlFor="confirm" className="text-sm font-semibold">Confirm new password</label>
              <input
                id="confirm" type="password" required autoComplete="new-password" value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#e8dcc6] px-4 py-2.5 text-sm outline-none focus:border-[#185632] focus:ring-2 focus:ring-[#185632]/20"
              />
            </div>
            {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">{error}</p>}
            <button disabled={pending} className="w-full rounded-full bg-[#185632] py-3 font-bold text-white hover:bg-[#0f2e1d] disabled:bg-neutral-300">
              {pending ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
