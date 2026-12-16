"use server";

import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error: string | null; email: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!isSupabaseConfigured) {
    return {
      email,
      error: "Supabase no está configurado. Agrega NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local.",
    };
  }
  if (!email || !password) {
    return { email, error: "Escribe tu correo y contraseña." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const message =
      error.code === "invalid_credentials"
        ? "Correo o contraseña incorrectos."
        : error.code === "email_not_confirmed"
          ? "Tu correo aún no está confirmado."
          : "No se pudo iniciar sesión. Inténtalo de nuevo.";
    return { email, error: message };
  }

  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  // Only this device: the default ("global") would also sign out the admin everywhere else.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}
