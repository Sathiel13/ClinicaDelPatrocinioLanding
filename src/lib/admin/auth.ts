import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type AdminUser = { id: string; email: string | null };

/** Real session check for admin pages and actions (the proxy check is only optimistic). */
export async function requireUser(): Promise<AdminUser> {
  // Session validation reads the clock (token expiry): mark it as request-time work.
  await io();
  if (!isSupabaseConfigured) redirect("/admin/login");
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/admin/login");
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
}
