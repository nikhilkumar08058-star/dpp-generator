import { createClient, type SupabaseClient } from "@supabase/supabase-js";
// Browser client uses ANON key + Row Level Security (see supabase/schema.sql).
// If env vars are absent the app runs in local demo mode (localStorage) so the
// founder can try everything before creating any account. No secrets in code.
let client: SupabaseClient | null = null;
export function supabaseBrowser(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;
  if (!client) client = createClient(url, anon);
  return client;
}
export const supabaseConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
