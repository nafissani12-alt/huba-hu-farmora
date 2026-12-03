import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import type { CurrentUser } from "@/lib/auth";

// Server-side admin guard — used by every /admin page and action.
// Both ADMIN (staff) and SUPER_ADMIN (owner) may use the admin panel.
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") redirect("/");
  return user;
}

// Super admin guard — only the owner can manage roles and admins.
export async function requireSuperAdmin(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "SUPER_ADMIN") redirect("/");
  return user;
}

// Seller guard — sellers manage only their own products. Admins may also
// open the seller panel (e.g. to preview it).
export async function requireSeller(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "SELLER" && user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") redirect("/");
  return user;
}
