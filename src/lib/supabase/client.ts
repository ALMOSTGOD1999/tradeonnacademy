import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./types";

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://diawmbgurkfodnwanquu.supabase.co";

const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRpYXdtYmd1cmtmb2Rud2FucXV1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4MjYzOTEsImV4cCI6MjA5NjQwMjM5MX0.aZ72aSSIVAUSV-S4dP4-WOoY2B6Bbg9fz4cVDY4Q6eE";

export function createClient() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
}
