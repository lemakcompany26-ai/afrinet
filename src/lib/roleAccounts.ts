
import { requireSupabase } from "./supabase";
import type { AccountRole } from "../types/auth";

export type RoleAccountAnswers = {
  state?: string;
  city?: string;
  main_goal?: string;
  buying_interests?: string;
  contact_preference?: string;
  profession?: string;
  skills_services?: string;
  service_description?: string;
  service_area?: string;
  business_name?: string;
  business_description?: string;
  products_to_sell?: string;
  business_status?: string;
  phone?: string;
  [key: string]: unknown;
};

export type AccountSettings = {
  account_role: AccountRole;
  email_notifications: boolean;
  push_notifications: boolean;
  marketing_notifications: boolean;
  profile_visibility: "public" | "members" | "private";
  allow_direct_messages: boolean;
  marketplace_preferences: Record<string, unknown>;
  dashboard_preferences: Record<string, unknown>;
};

export type RoleAccountData = {
  details: Record<string, unknown> | null;
  settings: AccountSettings | null;
};

export const defaultAccountSettings: AccountSettings = {
  account_role: "customer",
  email_notifications: true,
  push_notifications: false,
  marketing_notifications: false,
  profile_visibility: "public",
  allow_direct_messages: true,
  marketplace_preferences: {},
  dashboard_preferences: {},
};

export function getAccountTypeForRole(role: AccountRole) {
  if (role === "professional") return "professional" as const;
  if (role === "seller") return "business" as const;
  if (role === "both") return "both" as const;
  return "customer" as const;
}

export async function saveRoleAccountSetup(
  role: AccountRole,
  answers: RoleAccountAnswers,
  settings: Partial<AccountSettings> = {}
) {
  const db = requireSupabase();

  const { data, error } = await db.rpc("save_afrin_account_setup", {
    p_account_role: role,
    p_answers: answers,
    p_settings: {
      ...defaultAccountSettings,
      ...settings,
      account_role: role,
    },
  });

  if (error) throw error;
  return data;
}

export async function getRoleAccountData(
  userId: string,
  role: AccountRole
): Promise<RoleAccountData> {
  const db = requireSupabase();

  const settingsRequest = db
    .from("account_settings")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  let detailsRequest;

  if (role === "professional") {
    detailsRequest = db
      .from("professional_account_details")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
  } else if (role === "seller") {
    detailsRequest = db
      .from("reseller_account_details")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
  } else if (role === "both") {
    detailsRequest = db
      .from("professional_account_details")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
  } else {
    detailsRequest = db
      .from("customer_account_details")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
  }

  const [detailsResult, settingsResult] = await Promise.all([
    detailsRequest,
    settingsRequest,
  ]);

  if (detailsResult.error) throw detailsResult.error;
  if (settingsResult.error) throw settingsResult.error;

  return {
    details: detailsResult.data as Record<string, unknown> | null,
    settings: settingsResult.data
      ? (settingsResult.data as AccountSettings)
      : null,
  };
}

export async function saveAccountSettings(
  userId: string,
  role: AccountRole,
  settings: Partial<AccountSettings>
) {
  const db = requireSupabase();

  const payload = {
    ...defaultAccountSettings,
    ...settings,
    user_id: userId,
    account_role: role,
    updated_at: new Date().toISOString(),
  };

  const { error } = await db
    .from("account_settings")
    .upsert(payload, { onConflict: "user_id" });

  if (error) throw error;
}
