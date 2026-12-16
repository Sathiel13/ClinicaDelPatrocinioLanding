import { cacheLife, cacheTag } from "next/cache";
import {
  fallbackAnnouncements,
  fallbackMedications,
  fallbackPromotions,
  fallbackServices,
} from "./fallback-data";
import { isSupabaseConfigured } from "./supabase/env";
import { createPublicClient } from "./supabase/public";
import type { Announcement, MedicalService, Medication, Promotion } from "./types";

/**
 * Public, cached reads for the landing page.
 * Each table has a cache tag (see CACHE_TAGS) that the admin panel
 * expires after a mutation with `updateTag(tag)`.
 *
 * Demo data (fallback-data.ts) is shown when Supabase is not configured, and in
 * development when a table has no visible rows. In production a configured site
 * never shows demo data (it would mean fake prices): empty sections show a message.
 */

export const CACHE_TAGS = {
  promotions: "promotions",
  medications: "medications",
  medical_services: "medical_services",
  announcements: "announcements",
} as const;

export type SectionData<T> = { items: T[]; isDemo: boolean };

async function readTable<T>(
  table: keyof typeof CACHE_TAGS,
  build: (supabase: ReturnType<typeof createPublicClient>) => PromiseLike<{
    data: unknown;
    error: { message: string } | null;
  }>,
  fallback: T[],
): Promise<SectionData<T>> {
  if (!isSupabaseConfigured) return { items: fallback, isDemo: true };
  const empty: SectionData<T> =
    process.env.NODE_ENV === "development" ? { items: fallback, isDemo: true } : { items: [], isDemo: false };

  try {
    const { data, error } = await build(createPublicClient());
    if (error) {
      console.error(`[queries] ${table}:`, error.message);
      return empty;
    }
    const rows = (data ?? []) as T[];
    return rows.length > 0 ? { items: rows, isDemo: false } : empty;
  } catch (err) {
    console.error(`[queries] ${table}:`, err);
    return empty;
  }
}

export async function getPromotions(): Promise<SectionData<Promotion>> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.promotions);

  // RLS already restricts anon to active promotions within their validity dates.
  return readTable<Promotion>(
    "promotions",
    (supabase) =>
      supabase
        .from("promotions")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false })
        .limit(12),
    fallbackPromotions,
  );
}

export async function getMedications(): Promise<SectionData<Medication>> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.medications);

  const result = await readTable<Medication>(
    "medications",
    (supabase) =>
      supabase
        .from("medications")
        .select("*")
        .eq("is_active", true)
        .order("is_featured", { ascending: false })
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true })
        .limit(200),
    fallbackMedications,
  );
  // PostgREST may serialize numeric columns as strings.
  return {
    ...result,
    items: result.items.map((m) => ({
      ...m,
      price: Number(m.price),
      previous_price: m.previous_price == null ? null : Number(m.previous_price),
    })),
  };
}

export async function getMedicalServices(): Promise<SectionData<MedicalService>> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.medical_services);

  return readTable<MedicalService>(
    "medical_services",
    (supabase) =>
      supabase
        .from("medical_services")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
    fallbackServices,
  );
}

export async function getAnnouncements(): Promise<SectionData<Announcement>> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.announcements);

  return readTable<Announcement>(
    "announcements",
    (supabase) =>
      supabase
        .from("announcements")
        .select("*")
        .eq("is_active", true)
        .order("published_at", { ascending: false })
        .order("sort_order", { ascending: true })
        .limit(9),
    fallbackAnnouncements,
  );
}
