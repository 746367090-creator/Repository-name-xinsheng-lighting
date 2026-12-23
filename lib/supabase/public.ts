import { createClient as createSupabaseClient } from "@supabase/supabase-js";

const DATA_CACHE_SECONDS = 120;

// Public Supabase reads go through Next.js Data Cache (120s), so a crawler burst
// cannot hit the database on every request. Admin/draft reads use the
// cookie-based client in lib/supabase/server.ts and are never affected.
const cachedFetch: typeof fetch = (input, init) => {
  const method = String(init?.method ?? "GET").toUpperCase();
  if (method !== "GET") return fetch(input, init);
  const headers = new Headers(init?.headers);
  if (headers.has("Authorization")) return fetch(input, init);
  return fetch(input, {
    ...init,
    next: { revalidate: DATA_CACHE_SECONDS },
  } as RequestInit);
};

// Read-only anonymous client for public pages. It deliberately does NOT touch
// cookies, so pages that use it can be statically rendered / ISR-cached.
// Row Level Security still limits reads to published rows for the anon role.
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: cachedFetch },
  });
}
