import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@/types";

export interface CurrentUser {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
}

// Returns the logged-in user (Supabase Auth + our User table), or null.
// Creates the User row on first sight (e.g. after email confirmation).
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const authUser = data.user;
  if (!authUser || !authUser.email) return null;

  if (prisma) {
    try {
      const dbUser = await prisma.user.upsert({
        where: { id: authUser.id },
        update: { email: authUser.email },
        create: {
          id: authUser.id,
          email: authUser.email,
          name: (authUser.user_metadata?.name as string | undefined) ?? null,
        },
      });
      return { id: dbUser.id, email: dbUser.email, name: dbUser.name, role: dbUser.role as UserRole };
    } catch {
      // DB unavailable — fall back to auth-only identity
    }
  }
  return { id: authUser.id, email: authUser.email, name: null, role: "CUSTOMER" };
}
