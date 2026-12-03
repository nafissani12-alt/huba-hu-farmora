"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export interface AuthState {
  error: string | null;
  message: string | null;
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email and password are required.", message: null };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Login failed. Check your email and password.", message: null };

  // Smart redirect: send each role straight to its own home
  let destination = "/account/orders";
  if (data.user && prisma) {
    try {
      const row = (await prisma.user.findUnique({
        where: { id: data.user.id },
        select: { role: true },
      })) as unknown as { role: string } | null;
      if (row?.role === "ADMIN" || row?.role === "SUPER_ADMIN") destination = "/admin";
      else if (row?.role === "SELLER") destination = "/seller";
    } catch {
      // Fall through to the customer home
    }
  }
  redirect(destination);
}

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const phone = String(formData.get("phone") ?? "").trim();

  if (name.length < 2) return { error: "Please enter your full name.", message: null };
  if (!email.includes("@")) return { error: "Please enter a valid email address.", message: null };
  if (password.length < 6) return { error: "Password must be at least 6 characters.", message: null };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  });
  if (error) return { error: `Registration failed: ${error.message}`, message: null };

  // Mirror the auth user into our User table (used for orders, roles)
  if (data.user && prisma) {
    try {
      await prisma.user.upsert({
        where: { id: data.user.id },
        update: { email, name, phone: phone || null },
        create: { id: data.user.id, email, name, phone: phone || null },
      });
    } catch {
      // Auth account exists; the User row will be created on first login
    }
  }

  if (!data.session) {
    return { error: null, message: "Account created! Please check your email to confirm, then login." };
  }
  redirect("/account/orders");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
