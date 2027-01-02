
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const ADMIN_EMAIL = "developer.mosco.dev@gmail.com";

export const adminSupabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: {
          storageKey: "afrinet-admin-auth-v1",
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      })
    : null;

export function requireAdminSupabase() {
  if (!adminSupabase) {
    throw new Error(
      "AFRINET admin authentication is not configured. Check the Supabase environment variables."
    );
  }

  return adminSupabase;
}

const VERIFIED_KEY = "afrinet-admin-mfa-user";

export function setAdminMfaVerified(userId: string) {
  localStorage.setItem(VERIFIED_KEY, userId);
}

export function isAdminMfaVerified(userId: string) {
  return localStorage.getItem(VERIFIED_KEY) === userId;
}

export function clearAdminMfaVerified() {
  localStorage.removeItem(VERIFIED_KEY);
}
