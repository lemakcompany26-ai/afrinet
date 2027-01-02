import type { AccountRole } from "../types/auth";
import type { WorkspaceRole } from "./types";

export function getWorkspaceRole(
  role?: AccountRole | string | null
): WorkspaceRole {
  if (role === "professional") return "professional";
  if (role === "seller") return "seller";

  // A combined account starts in the customer workspace.
  // We will add an account switcher in a later batch.
  return "customer";
}

export function getWorkspaceTitle(role: WorkspaceRole) {
  if (role === "professional") return "Professional workspace";
  if (role === "seller") return "Seller workspace";
  return "Customer workspace";
}

export function getWorkspaceGreeting(name?: string | null) {
  const firstName = name?.trim().split(/\s+/)[0];
  return firstName ? `Welcome back, ${firstName}` : "Welcome back";
}
