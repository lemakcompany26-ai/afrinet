
import type { AfrinetProfile, AccountRole } from "../types/auth";
import { requireSupabase } from "./supabase";

type ProfileRow = {
  id: string;
  display_name?: string | null;
  username?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  phone?: string | null;
  location?: string | null;
  account_type?: AfrinetProfile["account_type"];
  account_role?: AccountRole;
  onboarding_completed?: boolean;
  created_at?: string;
  updated_at?: string;
};

function mapProfile(row: ProfileRow): AfrinetProfile {
  const legacyType = row.account_type ?? "customer";

  return {
    id: row.id,
    full_name: row.display_name ?? null,
    username: row.username ?? null,
    avatar_url: row.avatar_url ?? null,
    bio: row.bio ?? null,
    phone: row.phone ?? null,
    location: row.location ?? null,
    account_type: legacyType,
    account_role:
      row.account_role ??
      (legacyType === "professional"
        ? "professional"
        : legacyType === "business"
          ? "seller"
          : legacyType === "both"
            ? "both"
            : "customer"),
    profile_completed: row.onboarding_completed === true,
    created_at: row.created_at ?? "",
    updated_at: row.updated_at ?? "",
  };
}

export async function getUserProfile(
  userId: string
): Promise<AfrinetProfile | null> {
  const db = requireSupabase();

  const { data, error } = await db
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;

  return data ? mapProfile(data as ProfileRow) : null;
}

export async function saveUserProfile(
  userId: string,
  updates: Partial<AfrinetProfile>
): Promise<AfrinetProfile> {
  const db = requireSupabase();

  const payload: Record<string, unknown> = { id: userId };

  if (updates.full_name !== undefined) {
    payload.display_name = updates.full_name;
  }

  if (updates.username !== undefined) {
    payload.username = updates.username;
  }

  if (updates.avatar_url !== undefined) {
    payload.avatar_url = updates.avatar_url;
  }

  if (updates.bio !== undefined) {
    payload.bio = updates.bio;
  }

  if (updates.phone !== undefined) {
    payload.phone = updates.phone;
  }

  if (updates.location !== undefined) {
    payload.location = updates.location;
  }

  if (updates.account_type !== undefined) {
    payload.account_type = updates.account_type;
  }

  if (updates.account_role !== undefined) {
    payload.account_role = updates.account_role;
  }

  if (updates.profile_completed !== undefined) {
    payload.onboarding_completed = updates.profile_completed;
  }

  const { data, error } = await db
    .from("profiles")
    .upsert(payload, { onConflict: "id" })
    .select("*")
    .single();

  if (error) throw error;

  return mapProfile(data as ProfileRow);
}
