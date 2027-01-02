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

export function accountTypeForRole(role: AccountRole) {
  if (role === "professional") return "professional" as const;
  if (role === "seller") return "business" as const;
  if (role === "both") return "both" as const;
  return "customer" as const;
}

export function getProfileCompletionRoute(
  profile: AfrinetProfile | null,
  _user: User
): "/complete-profile" | "/account" {
  return profile?.profile_completed === true
    ? "/account"
    : "/complete-profile";
}
