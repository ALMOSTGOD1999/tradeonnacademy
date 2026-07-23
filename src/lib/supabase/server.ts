import { createServerClient } from "@supabase/ssr";
import type { Database } from "./types";

export function createServerSupabase() {
  const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL ||
    "https://diawmbgurkfodnwanquu.supabase.co";

  // Service role key — required for server-side admin operations.
  // Checks process.env (Node/Wrangler) and import.meta.env (Vite SSR/dev).
  const serviceRoleKey =
    (typeof process !== "undefined" &&
      process.env?.SUPABASE_SERVICE_ROLE_KEY) ||
    (typeof import.meta.env !== "undefined" &&
      import.meta.env.SUPABASE_SERVICE_ROLE_KEY) ||
    "";

  if (!serviceRoleKey) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY. " +
        "Server admin operations require the Supabase service-role key. " +
        "Add SUPABASE_SERVICE_ROLE_KEY to your .env file (local dev) or wrangler.jsonc vars (Cloudflare Workers).",
    );
  }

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
