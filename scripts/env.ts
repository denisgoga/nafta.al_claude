import { createClient } from "@supabase/supabase-js";

/** Supabase client for scripts, or null when the env vars are missing. */
export function scriptDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}

export const USER_AGENT = "nafta.al data import (+https://nafta.al)";
