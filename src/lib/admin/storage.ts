import { MEDIA_BUCKET, SUPABASE_URL } from "@/lib/supabase/env";

/** Public URL prefix of files in the `media` bucket. */
export const MEDIA_PUBLIC_PREFIX = `${SUPABASE_URL}/storage/v1/object/public/${MEDIA_BUCKET}/`;

/** Returns the object path inside `media` for one of our public URLs, or null for foreign URLs. */
export function mediaPathFromUrl(url: string | null | undefined): string | null {
  if (!url || !url.startsWith(MEDIA_PUBLIC_PREFIX)) return null;
  const path = decodeURIComponent(url.slice(MEDIA_PUBLIC_PREFIX.length).split("?")[0]);
  return path && !path.includes("..") ? path : null;
}
