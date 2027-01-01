import type { User } from "@supabase/supabase-js";
import type { AfrinetProfile, AccountRole } from "../types/auth";

export function getAccountRole(
  role: unknown,
  accountType: unknown
): AccountRole {
  if (
    role === "customer" ||
    role === "professional" ||
    role === "seller" ||
    role === "both"
  ) {
    return role;
  }

  if (accountType === "professional") return "professional";
  if (accountType === "business") return "seller";
  if (accountType === "both") return "both";

  return "customer";
}

export function getProfileCompletionRoute(
  profile: AfrinetProfile | null,
  user: User
): "/complete-profile" | "/account" {
  if (profile?.profile_completed === true) {
    return "/account";
  }

  // A new Google account may have metadata but no AFRINET profile row yet.
  // Metadata alone must not be treated as completed onboarding.
  return "/complete-profile";
}
