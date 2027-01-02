import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { WorkspaceRole } from "../types";

interface Props {
  role: WorkspaceRole;
  children: ReactNode;
}

export default function WorkspaceRoleGuard({ role, children }: Props) {
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <main className="auth-loading">
        <div className="auth-spinner" />
        <p>Verifying workspace access...</p>
      </main>
    );
  }

  if (!profile) return <Navigate to="/login" replace />;

  const accountRole = profile.account_role;

  const permitted =
    accountRole === "both" ||
    accountRole === role ||
    (role === "seller" && profile.account_type === "business");

  if (!permitted) {
    return <Navigate to="/workspace" replace />;
  }

  return <>{children}</>;
}
