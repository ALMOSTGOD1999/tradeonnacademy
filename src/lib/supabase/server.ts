import { createServerClient } from "@supabase/ssr";
import type { Database } from "./types";

export function createServerSupabase() {
  const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL ||
    "https://diawmbgurkfodnwanquu.supabase.co";

  // Service role key from env or hardcoded fallback
  const serviceRoleKey =
    (typeof process !== "undefined" &&
      process.env?.SUPABASE_SERVICE_ROLE_KEY) ||
    "";

  const anonKey =
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpYXdtYmd1cmtmb2Rud2FucXV1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4MjYzOTEsImV4cCI6MjA5NjQwMjM5MX0.aZ72aSSIVAUSV-S4dP4-WOoY2B6Bbg9fz4cVDY4Q6eE";

  return createServerClient<Database>(supabaseUrl, serviceRoleKey || anonKey, {
    cookies: {
      getAll() {
        return [];
      },
      setAll() {
        // no-op in server functions
      },
    },
  });
}
