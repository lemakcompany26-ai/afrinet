
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { WorkspaceRole } from "../types";

interface Props {
  role: WorkspaceRole;
  children: ReactNode;
}

export default function WorkspaceRoleGuard({ role, children }: Props) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <main className="auth-loading">
        <div className="auth-spinner" />
        <p>Verifying workspace access...</p>
      </main>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (!profile) {
    return <Navigate to="/complete-profile" replace />;
  }

  const accountRole = profile.account_role;

  if (accountRole === "both") {
    return <Navigate to="/workspace/switch" replace />;
  }

  if (accountRole !== role) {
    const correctRole: WorkspaceRole | null =
      accountRole === "customer" ||
      accountRole === "professional" ||
      accountRole === "seller"
        ? accountRole
        : null;

    return (
      <Navigate
        to={correctRole ? `/workspace/${correctRole}` : "/workspace"}
        replace
      />
    );
  }

  return <>{children}</>;
}
