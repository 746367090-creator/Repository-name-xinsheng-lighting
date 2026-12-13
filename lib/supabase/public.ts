import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Read-only anonymous client for public pages. It deliberately does NOT touch
// cookies, so pages that use it can be statically rendered / ISR-cached.
// Row Level Security still limits reads to published rows for the anon role.
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
