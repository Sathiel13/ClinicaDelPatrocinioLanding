import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { AdminRow } from "@/components/admin/resource-form";
import { requireUser } from "./auth";
import { RESOURCES, type TableName } from "./resources";

/** All rows of a table for the admin (authenticated RLS returns inactive rows too). */
export async function getAdminRows(table: TableName) {
  await requireUser();
  const supabase = await createClient();
  const orderColumn = table === "announcements" ? "published_at" : "sort_order";
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order(orderColumn, { ascending: table !== "announcements" })
    .order("created_at", { ascending: false });

  if (error) throw new Error(`No se pudieron cargar ${RESOURCES[table].title.toLowerCase()}: ${error.message}`);

  const rows = (data ?? []) as AdminRow[];
  const suggestions: Record<string, string[]> = {};
  for (const field of RESOURCES[table].fields) {
    if (!field.suggestFromColumn) continue;
    const values = new Set(rows.map((r) => r[field.name]).filter((v): v is string => typeof v === "string" && v !== ""));
    suggestions[field.name] = Array.from(values).sort((a, b) => a.localeCompare(b, "es"));
  }
  return { rows, suggestions };
}

/** Today's date in Mexico City as YYYY-MM-DD. */
export function todayInMexico() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());
}

export async function getCounts() {
  await requireUser();
  const supabase = await createClient();
  const tables = Object.keys(RESOURCES) as TableName[];
  const results = await Promise.all(
    tables.map(async (table) => {
      const [total, active] = await Promise.all([
        supabase.from(table).select("id", { count: "exact", head: true }),
        supabase.from(table).select("id", { count: "exact", head: true }).eq("is_active", true),
      ]);
      return [table, { total: total.count ?? 0, active: active.count ?? 0 }] as const;
    }),
  );
  return Object.fromEntries(results) as Record<TableName, { total: number; active: number }>;
}
