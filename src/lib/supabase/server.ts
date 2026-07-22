import { createServerClient } from "@supabase/ssr";
import type { Database } from "./types";

/**
 * Creates a Supabase client for use in server functions.
 * Uses the service-role key so it can perform admin operations
 * like listing all users and modifying their roles.
 */
export function createServerSupabase() {
  // Cloudflare Workers: env vars defined in wrangler.jsonc "vars" are
  // accessible via process.env (when nodejs_compat is enabled).
  const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL ||
    (typeof process !== "undefined" && process.env?.SUPABASE_URL) ||
    "";
  const serviceRoleKey =
    (typeof process !== "undefined" &&
      process.env?.SUPABASE_SERVICE_ROLE_KEY) ||
    "";

  return createServerClient<Database>(supabaseUrl, serviceRoleKey, {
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
