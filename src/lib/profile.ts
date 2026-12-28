import type { AfrinetProfile } from "../types/auth";
import { supabase } from "./supabase";

export async function getUserProfile(
  userId: string
): Promise<AfrinetProfile | null> {
  if (!supabase) {
    throw new Error("AFRINET Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;

  return data as AfrinetProfile | null;
}

export async function saveUserProfile(
  userId: string,
  updates: Partial<AfrinetProfile>
): Promise<AfrinetProfile> {
  if (!supabase) {
    throw new Error("AFRINET Supabase is not configured.");
  }

  const safeUpdates = {
    ...updates,
    id: userId,
  };

  const { data, error } = await supabase
    .from("profiles")
    .upsert(safeUpdates, { onConflict: "id" })
    .select("*")
    .single();

  if (error) throw error;

  return data as AfrinetProfile;
}
